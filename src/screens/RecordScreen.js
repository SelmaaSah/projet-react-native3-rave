import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { useDispatch, useSelector } from "react-redux";
import { saveToStorage } from "../utils/audioFiles";
import { addRecording, recordingsSelector, removeRecording } from "../store/recordingsSlice";
import { deleteFromStorage } from "../utils/audioFiles";
import RecordingItem from "../components/RecordingItem";

// Vue Record : enregistrement de clips audio.
export default function RecordScreen() {
    // Permission micro (gérée par expo-av).
    const [permission, requestPermission] = Audio.usePermissions();

    // L'objet "recording" en cours (null si on n'enregistre pas).
    const [recording, setRecording] = useState(null);

    // L'uri du dernier clip enregistré (pour le réécouter/sauver ensuite).
    const [lastUri, setLastUri] = useState(null);

    // L'objet "sound" en cours de lecture (null si rien ne joue).
   const [sound, setSound] = useState(null);
   const [isPlaying, setIsPlaying] = useState(false);

   const dispatch = useDispatch();
   const [name, setName] = useState("");

   const recordings = useSelector(recordingsSelector);

    // Démarre l'enregistrement.
    async function startRecording() {
        try {
            // On demande la permission micro si pas encore accordée.
            if (!permission || !permission.granted) {
                const res = await requestPermission();
                if (!res.granted) {
                    Alert.alert("Permission refusée", "Le micro est nécessaire.");
                    return;
                }
            }
            // Configuration nécessaire pour enregistrer (surtout sur iOS).
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });
            // Création + démarrage de l'enregistrement (qualité haute).
            const { recording: newRecording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            setRecording(newRecording);
            setLastUri(null); // on oublie l'ancien clip
            // On nettoie l'éventuel son chargé précédemment.
            if (sound) {
                await sound.unloadAsync();
                setSound(null);
            }
            setIsPlaying(false);
        } catch (error) {
            Alert.alert("Erreur", "Impossible de démarrer l'enregistrement.");
        }
    }

    // Arrête l'enregistrement et récupère le fichier.
    async function stopRecording() {
        try {
            await recording.stopAndUnloadAsync();
            const uri = recording.getURI(); // chemin du fichier dans le cache
            setLastUri(uri);
            setRecording(null);
        } catch (error) {
            Alert.alert("Erreur", "Impossible d'arrêter l'enregistrement.");
        }
    }

    // Joue ou met en pause le dernier clip enregistré.
   // Joue ou met en pause le dernier clip enregistré.
    async function togglePlay() {
        try {
            // Si un son joue déjà, on le met en pause.
            if (sound && isPlaying) {
                await sound.pauseAsync();
                setIsPlaying(false);
                return;
            }

            // Si un son est chargé mais en pause, on le relance.
            if (sound && !isPlaying) {
                await sound.playAsync();
                setIsPlaying(true);
                return;
            }

            // Sinon (aucun son chargé) : on charge le clip et on le joue.
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: lastUri },
                { shouldPlay: true } // démarre la lecture directement
            );
            setSound(newSound);
            setIsPlaying(true);

            // Quand la lecture se termine vraiment, on décharge et on réinitialise.
            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded && status.didJustFinish) {
                    setIsPlaying(false);
                    newSound.unloadAsync();
                    setSound(null);
                }
            });
        } catch (error) {
            Alert.alert("Erreur", "Impossible de lire le clip.");
        }
    }

    
    // Sauvegarde le clip : copie en permanent + ajout dans Redux.
     async function handleSave() {
         if (!lastUri) return;
         if (name.trim() === "") {
             Alert.alert("Nom manquant", "Donne un nom à ton enregistrement.");
             return;
         }
         try {
             const id = Date.now().toString();
             // On copie le fichier du cache vers le stockage permanent.
             const permanentUri = await saveToStorage(lastUri, id);
             // On ajoute l'enregistrement dans le store Redux (donc persistant).
             dispatch(addRecording({ id: id, name: name, uri: permanentUri }));
             // On réinitialise pour le prochain enregistrement.
             setName("");
             setLastUri(null);
             Alert.alert("Enregistré", "Ton clip a été sauvegardé !");
         } catch (error) {
             Alert.alert("Erreur", "Impossible de sauvegarder le clip.");
         }
     }

    // Supprime un enregistrement : fichier + entrée Redux.
    async function handleDelete(rec) {
        try {
            await deleteFromStorage(rec.uri); // on efface le fichier permanent
            dispatch(removeRecording(rec.id)); // on retire de la liste Redux
        } catch (error) {
            Alert.alert("Erreur", "Suppression impossible.");
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Enregistrement</Text>

            {/* Bouton micro : rouge pendant l'enregistrement */}
            <TouchableOpacity
                style={[styles.recordButton, recording && styles.recording]}
                onPress={recording ? stopRecording : startRecording}
            >
                <Ionicons
                    name={recording ? "stop" : "mic"}
                    size={40}
                    color="#fff"
                />
            </TouchableOpacity>

            <Text style={styles.hint}>
                {recording ? "Enregistrement en cours..." : "Appuie pour enregistrer"}
            </Text>

            {/* Message temporaire pour vérifier qu'on a bien un clip */}
            {lastUri ? (
            <View style={styles.playZone}>
                <Text style={styles.ok}>Clip enregistré !</Text>
                <TouchableOpacity style={styles.playButton} onPress={togglePlay}>
                    <Ionicons name={isPlaying ? "pause" : "play"} size={24} color="#fff" />
                    <Text style={styles.playText}>{isPlaying ? "Pause" : "Écouter"}</Text>
                </TouchableOpacity>
                <TextInput
                style={styles.nameInput}
                placeholder="Nom du clip"
                value={name}
                onChangeText={setName}
                />
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Ionicons name="save" size={20} color="#fff" />
                    <Text style={styles.playText}>Sauvegarder</Text>
                </TouchableOpacity>
            </View>
            ) : null}

            <Text style={styles.listTitle}>Mes enregistrements</Text>
            <FlatList
                style={styles.list}
                data={recordings}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <RecordingItem recording={item} onDelete={handleDelete} />
                )}
            />

            </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", paddingTop: 40 },
    title: { fontSize: 20, fontWeight: "700", marginBottom: 30 },
    recordButton: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: "#007aff",
        justifyContent: "center",
        alignItems: "center",
    },
    recording: { backgroundColor: "#ff3b30" },
    hint: { marginTop: 16, color: "#555" },
    ok: { marginTop: 20, color: "green", fontWeight: "600" },


    playZone: { marginTop: 20, alignItems: "center" },
   playButton: {
       flexDirection: "row",
       alignItems: "center",
       backgroundColor: "#34c759",
       paddingHorizontal: 20,
       paddingVertical: 10,
       borderRadius: 10,
       marginTop: 10,
   },
   playText: { color: "#fff", fontWeight: "600", marginLeft: 8 },


   nameInput: {
         backgroundColor: "#f2f2f2",
         borderRadius: 8,
         paddingHorizontal: 12,
         paddingVertical: 8,
         marginTop: 16,
         width: 200,
     },
     saveButton: {
         flexDirection: "row",
         alignItems: "center",
         backgroundColor: "#007aff",
         paddingHorizontal: 20,
         paddingVertical: 10,
         borderRadius: 10,
         marginTop: 10,
     },

     listTitle: { fontSize: 16, fontWeight: "700", marginTop: 30, marginBottom: 6 },
     list: { width: "100%" },
});