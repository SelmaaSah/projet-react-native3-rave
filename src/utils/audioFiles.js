// Utilitaires pour gérer les fichiers audio dans le stockage permanent.
   // On utilise l'API "legacy" d'expo-file-system (plus simple, proche du cours).
   import * as FileSystem from "expo-file-system/legacy";

   // Dossier permanent où on range les enregistrements.
   const RECORDINGS_DIR = FileSystem.documentDirectory + "recordings/";

   // Crée le dossier des enregistrements s'il n'existe pas encore.
   async function ensureDirExists() {
       const info = await FileSystem.getInfoAsync(RECORDINGS_DIR);
       if (!info.exists) {
           await FileSystem.makeDirectoryAsync(RECORDINGS_DIR, { intermediates: true });
       }
   }

   // renvoie le nouveau chemin permanent du fichier.
   export async function saveToStorage(tempUri, id) {
       await ensureDirExists();
       // On garde l'extension d'origine (.m4a la plupart du temps).
       const extension = tempUri.split(".").pop();
       const newPath = RECORDINGS_DIR + id + "." + extension;
       await FileSystem.copyAsync({ from: tempUri, to: newPath });
       return newPath;
   }

   // supprime un fichier du stockage permanent (si présent)
   export async function deleteFromStorage(uri) {
       const info = await FileSystem.getInfoAsync(uri);
       if (info.exists) {
           await FileSystem.deleteAsync(uri);
       }
   }