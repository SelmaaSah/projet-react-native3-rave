- **Réalisatrice du projet** : Sahraoui Selma
- **Formation** : LP PROJET WEB
- **Date** : Mai 2026

# RAVE App — Transfert de timbre audio

Application mobile **React Native / Expo** permettant d'enregistrer des sons,
de les envoyer à un serveur de transfert de timbre (modèle **RAVE**), puis
d'écouter le résultat transformé (voix transformée en jazz, chat, chien, etc.).

Le calcul du modèle est trop lourd pour le téléphone : il est réalisé par un
serveur Python (fourni séparément) auquel l'application se connecte.

## Principe de l'application

L'application s'organise en trois vues, accessibles en **swipant** entre les
onglets en haut :

- **Home** : saisie de l'adresse IP et du port du serveur, et bouton pour
  tester la connexion.
- **Record** : enregistrement de clips audio avec le micro, lecture, sauvegarde
  (avec un nom), et liste des enregistrements (réécoute / suppression).
- **RAVE** : choix d'un modèle sur le serveur, choix d'un clip (un enregistrement
  ou un fichier du téléphone), envoi au serveur, puis écoute du son original et
  du son transformé.

## Technologies utilisées

- React Native (Expo, SDK 54)
- Redux Toolkit + redux-persist (état global partagé et persistant)
- React Navigation (onglets supérieurs swipables : material-top-tabs)
- expo-av (enregistrement et lecture audio)
- expo-file-system (gestion des fichiers : stockage permanent, upload, download)
- expo-document-picker (choix d'un fichier audio du téléphone)
- @expo/vector-icons (icônes Ionicons)

## Organisation du code

```
App.js                         Point d'entrée : navigation + Provider Redux + persist
src/
  api/
    server.js                  Toutes les requêtes au serveur (connexion, modèles,
                               upload, download)
  store/
    store.js                   Configuration du store Redux + redux-persist
    serverSlice.js             État du serveur (ip, port)
    recordingsSlice.js         Liste des enregistrements sauvegardés
  utils/
    audioFiles.js              Copie/suppression des fichiers audio (stockage permanent)
  components/
    RecordingItem.js           Une ligne de la liste des enregistrements
  screens/
    HomeScreen.js              Vue Home (connexion serveur)
    RecordScreen.js            Vue Record (enregistrement audio)
    RaveScreen.js              Vue RAVE (transfert de timbre)
```

### Choix d'architecture (Redux vs useState)

Conformément aux consignes :
- Les données **partagées entre les vues** sont dans le store Redux :
  l'adresse du serveur (utilisée par Home et RAVE) et la liste des
  enregistrements (créée dans Record, utilisée dans RAVE).
- Les données **locales à un seul composant** (clip en cours d'enregistrement,
  état de lecture, modèle sélectionné, etc.) restent en `useState`.
- Le store est rendu **persistant** avec redux-persist : la liste des
  enregistrements est conservée à la réouverture de l'application. Les fichiers
  audio sont copiés du cache vers un dossier de stockage permanent
  (`documentDirectory/recordings/`).

## Installation et lancement

### Prérequis

- [Node.js](https://nodejs.org/) installé
- L'application **Expo Go** installée sur le téléphone
- Le serveur Python RAVE lancé (voir ci-dessous)
- Telelephone + ordi sur le même réseau Wi-Fi

### Application

```
git clone <url-du-depot>
cd rave-app
npm install
npx expo start
```

Scanner ensuite le QR code

### Serveur

Le serveur Python que vous nous avez fourni
(https://github.com/gnvIRCAM/RAVE-ONNX-Server). Après l'avoir installé selon ses
instructions, le lancer avec :

```
python server.py
```

Le terminal affiche alors l'adresse IP et le port à renseigner dans la vue Home
de l'application.

## Utilisation

1. **Home** : renseigner l'IP et le port affichés par le serveur, puis tester la
   connexion.
2. **Record** : enregistrer un clip, l'écouter, lui donner un nom et le sauvegarder.
3. **RAVE** : charger les modèles, en choisir un, sélectionner un clip, l'envoyer
   au serveur, puis comparer le son original et le son transformé.

## Difficultés rencontrées

- **Format de réponse du serveur** : la requête `/getmodels` ne renvoie pas
  directement un tableau mais un objet `{ "models": [...] }`. Il a fallu lire le
  champ `models` de la réponse pour remplir correctement la liste des modèles.
- **Mode audio iOS** : après un enregistrement, l'application reste en mode
  "enregistrement", ce qui empêche la lecture. Il a fallu repasser explicitement
  en mode lecture (`Audio.setAudioModeAsync` avec `allowsRecordingIOS: false`)
  avant de jouer un son, et activer `playsInSilentModeIOS` pour entendre le son
  même en mode silencieux.


## Limites connues

- L'application nécessite que le serveur Python soit lancé et accessible sur le
  même réseau Wi-Fi.
- Le transfert depuis un son par défaut intégré aux assets n'a pas été implémenté
  (seules les sources "enregistrement" et "fichier du téléphone" sont disponibles).