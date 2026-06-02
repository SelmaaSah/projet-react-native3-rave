// Fonctions de communication avec le serveur RAVE
import * as FileSystem from "expo-file-system/legacy";

// construit l'URL de base à partir de l'ip et du port
export function buildUrl(ip, port) {
    return "http://" + ip + ":" + port;
}

// test la connexion et renvoie true si le serveur répond
export async function testConnection(ip, port) {
    const response = await fetch(buildUrl(ip, port) + "/");
    return response.ok;
}

// récupère la liste des modèles disponibles (requête "/getmodels")
export async function getModels(ip, port) {
    const response = await fetch(buildUrl(ip, port) + "/getmodels");
    const json = await response.json();
    return json.models; 
}

// sélectionne le modèle à utiliser sur le serveur
export async function selectModel(ip, port, modelName) {
    const response = await fetch(buildUrl(ip, port) + "/selectModel/" + modelName);
    return response.ok;
}

// Envoie un clip audio au serveur pour transformation (requête POST "/upload")
// Repris du helpers.js fourni : upload multipart, champ "file".
export async function uploadClip(ip, port, fileUri) {
    const response = await FileSystem.uploadAsync(buildUrl(ip, port) + "/upload", fileUri, {
        fieldName: "file",
        httpMethod: "POST",
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        headers: { filename: fileUri },
    });
    return response;
}

// télécharge le clip transformé  vers un fichier local
// renvoie l'uri local du fichier téléchargé
export async function downloadResult(ip, port) {
    // Dossier où ranger les résultats transformés.
    const directory = FileSystem.documentDirectory + "rave_results/";
    const info = await FileSystem.getInfoAsync(directory);
    if (!info.exists) {
        await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
    }
    // nom unique pour éviter d'écraser les résultats précédents
    const target = directory + "result_" + Date.now() + ".wav";
    const { uri } = await FileSystem.downloadAsync(buildUrl(ip, port) + "/download", target);
    return uri;
}