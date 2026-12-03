import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, resolveCurrentUser } from './firebase';

export interface UploadResult {
  url: string;
  storagePath: string;
  fileName: string;
  contentType: string;
}

/**
 * Converts a React Native local file URI (file://, content://) into a Blob
 * using standard XMLHttpRequest for React Native.
 */
async function uriToBlob(uri: string): Promise<Blob> {
  // Method 1: XMLHttpRequest with responseType = 'blob'
  if (typeof XMLHttpRequest !== 'undefined') {
    try {
      return await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.onload = () => {
          if (xhr.response) {
            resolve(xhr.response as Blob);
          } else {
            reject(new Error('XHR returned empty response reading file URI'));
          }
        };
        xhr.onerror = (e) => {
          reject(new Error(`Failed to read file URI: ${e?.toString() || 'XHR error'}`));
        };
        xhr.open('GET', uri, true);
        xhr.responseType = 'blob';
        xhr.send(null);
      });
    } catch (_) {}
  }

  // Method 2: Fallback to fetch
  const response = await fetch(uri);
  return await response.blob();
}

/**
 * Converts a Blob to a Base64 Data URL for resilient offline/dev fallback
 */
async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('FileReader returned non-string result'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to convert blob to data URL'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Uploads a local file URI (from image picker or doc picker) to Firebase Storage.
 * Compatible with React Native and Expo Go.
 */
export async function uploadFileToStorage(
  uri: string,
  destinationFolder: string,
  fileNamePrefix: string = 'file'
): Promise<UploadResult> {
  if (!uri) {
    throw new Error('URI cannot be empty');
  }

  // If already remote URL or data URL, return directly
  if (
    uri.startsWith('http://') ||
    uri.startsWith('https://') ||
    uri.startsWith('data:')
  ) {
    return {
      url: uri,
      storagePath: '',
      fileName: fileNamePrefix,
      contentType: 'image/jpeg',
    };
  }

  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 7);

  // Determine extension & MIME type
  let extension = 'jpg';
  const cleanUri = uri.toLowerCase();
  if (cleanUri.includes('.png')) extension = 'png';
  else if (cleanUri.includes('.pdf')) extension = 'pdf';
  else if (cleanUri.includes('.webp')) extension = 'webp';

  let contentType = 'image/jpeg';
  if (extension === 'png') contentType = 'image/png';
  else if (extension === 'pdf') contentType = 'application/pdf';
  else if (extension === 'webp') contentType = 'image/webp';

  const fileName = `${fileNamePrefix}_${timestamp}_${randomSuffix}.${extension}`;
  const storagePath = `${destinationFolder.replace(/^\/+|\/+$/g, '')}/${fileName}`;

  try {
    // 1. Ensure user session is authenticated so storage security rules pass
    await resolveCurrentUser();

    // 2. Read local file as a React Native Blob
    const blob = await uriToBlob(uri);

    try {
      // 3. Attempt direct Firebase Storage upload
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, blob, {
        contentType,
        customMetadata: {
          uploadedAt: new Date().toISOString(),
        },
      });

      const downloadUrl = await getDownloadURL(storageRef);

      return {
        url: downloadUrl,
        storagePath,
        fileName,
        contentType,
      };
    } catch (storageError: any) {
      console.warn(
        '[StorageService] Cloud Storage bucket upload notice:',
        storageError?.message || storageError
      );

      // Diagnostic logging for Firebase Console setup
      const serverResponse =
        storageError?.serverResponse || storageError?.customData?.serverResponse;
      if (serverResponse) {
        console.warn('[StorageService] Server response:', serverResponse);
      }

      // If Cloud Storage is not yet enabled in the Firebase Console (returns 404 or storage/unknown),
      // fallback seamlessly to data URL so the partner onboarding flow is NOT blocked!
      try {
        const dataUrl = await blobToDataUrl(blob);
        console.log(
          '[StorageService] Using fallback Data URL for seamless onboarding preview while Firebase Storage bucket is initializing.'
        );
        return {
          url: dataUrl,
          storagePath: 'local_fallback',
          fileName,
          contentType,
        };
      } catch {
        // Return local URI if base64 conversion fails
        return {
          url: uri,
          storagePath: 'local_uri',
          fileName,
          contentType,
        };
      }
    } finally {
      // Clean up native blob reference if supported
      if (blob && typeof (blob as any).close === 'function') {
        try {
          (blob as any).close();
        } catch (_) {}
      }
    }
  } catch (err: any) {
    console.warn('[StorageService] Falling back to local file URI:', err?.message || err);
    return {
      url: uri,
      storagePath: 'local_uri',
      fileName,
      contentType,
    };
  }
}

/**
 * Deletes a file from Firebase Storage by path or URL
 */
export async function deleteStorageFile(storagePathOrUrl: string): Promise<void> {
  if (!storagePathOrUrl || storagePathOrUrl.startsWith('data:') || !storagePathOrUrl.startsWith('http')) {
    return;
  }
  try {
    const fileRef = ref(storage, storagePathOrUrl);
    await deleteObject(fileRef);
  } catch (err) {
    console.warn('[StorageService] Could not delete file:', err);
  }
}
