import { useState } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useSelector } from "react-redux";
import { serverSelector } from "../store/serverSlice";
import { getModels, selectModel } from "../api/server";
import * as DocumentPicker from "expo-document-picker";
import { recordingsSelector } from "../store/recordingsSlice";
import { uploadClip, downloadResult } from "../api/server";
import { Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

// Vue RAVE : choix d'un modèle, envoi d'un clip, écoute du résultat.
export default function RaveScreen() {
    // On a besoin de l'adresse du serveur (depuis Redux).
    const server = useSelector(serverSelector);

    // Liste des modèles récupérés et modèle actuellement choisi.
    const [models, setModels] = useState([]);
    const [selectedModel, setSelectedModel] = useState(null);

    const recordings = useSelector(recordingsSelector);
    // Clip source sélectionné : { uri, label } ou null.
    const [selectedClip, setSelectedClip] = useState(null);

    // true pendant le calcul serveur (pour afficher l'indicateur).
    const [loading, setLoading] = useState(false);
    // uri du résultat transformé téléchargé (null tant qu'on n'a rien).
    const [resultUri, setResultUri] = useState(null);

    // Son en cours de lecture (pour pouvoir l'arrêter avant d'en jouer un autre).
   const [sound, setSound] = useState(null);

    // Récupère la liste des modèles depuis le serveur.
    async function loadModels() {
        if (server.ip === "" || server.port === "") {
            Alert.alert("Serveur", "Configure d'abord l'iP et le port ");
            return;
        }
        try {
            const list = await getModels(server.ip, server.port);
            setModels(list);
        } catch (error) {
            Alert.alert("Erreur", "Impossible de récupérer les modèle");
        }
    }

    // sélectionne un modèle sur le serveur
    async function chooseModel(modelName) {
        try {
            await selectModel(server.ip, server.port, modelName);
            setSelectedModel(modelName);
        } catch (error) {
            Alert.alert("Erreur", "Impossible de sélectionner ce modèle.");
        }
    }

    // uuvre le sélecteur de fichiers du téléphone pour choisir un audio
    async function pickFromPhone() {
       try {
           const result = await DocumentPicker.getDocumentAsync({ type: "audio/*" });
           // Sur les versions récentes, le fichier est dans result.assets[0].
           if (!result.canceled && result.assets && result.assets.length > 0) {
               const file = result.assets[0];
               setSelectedClip({ uri: file.uri, label: file.name });
           }
       } catch (error) {
           Alert.alert("Erreur", "Impossible de choisir un fichier.");
       }
   }


   // envoie le clip au serveur, attend le calcul, puis télécharge le résultat.
   async function handleSend() {
       // vérification
       if (!selectedModel) {
           Alert.alert("Modèle", "Choisis d'abord un modèle.");
           return;
       }
       if (!selectedClip) {
           Alert.alert("Clip", "Choisis d'abord un clip à transformer.");
           return;
       }
       try {
           setLoading(true);       // on affiche l'indicateur
           setResultUri(null);     // on oublie l'ancien résultat
           //  On envoie le clip
           await uploadClip(server.ip, server.port, selectedClip.uri);
           //on télécharge le résultat transformé
           const uri = await downloadResult(server.ip, server.port);
           setResultUri(uri);
       } catch (error) {
           Alert.alert("Erreur", "Le transfert a échoué.");
       } finally {
           setLoading(false);      // on cache l'indicateur
       }
   }

   // joue un fichier audio à partir de son uri et on décharge d'abord un éventuel son déjà en cours.
   async function playUri(uri) {
       try {
           if (sound) {
               await sound.unloadAsync();
               setSound(null);
           }
           const { sound: newSound } = await Audio.Sound.createAsync(
               { uri: uri },
               { shouldPlay: true }
           );
           setSound(newSound);
           // On décharge automatiquement à la fin de la lecture.
           newSound.setOnPlaybackStatusUpdate((status) => {
               if (status.isLoaded && status.didJustFinish) {
                   newSound.unloadAsync();
                   setSound(null);
               }
           });
       } catch (error) {
           Alert.alert("Erreur", "Lecture impossible.");
       }
   }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Transfert RAVE</Text>

            <TouchableOpacity style={styles.loadButton} onPress={loadModels}>
                <Text style={styles.loadText}>Charger les modèles</Text>
            </TouchableOpacity>

            {/* liste horizontale des modèles disponibles */}
            <FlatList
                horizontal
                data={models}
                keyExtractor={(item) => item}
                style={styles.modelList}
                renderItem={({ item }) => {
                    const isSelected = item === selectedModel;
                    return (
                        <TouchableOpacity
                            style={[styles.modelChip, isSelected && styles.modelChipSelected]}
                            onPress={() => chooseModel(item)}
                        >
                            <Text style={isSelected ? styles.modelTextSelected : styles.modelText}>
                                {item}
                            </Text>
                        </TouchableOpacity>
                    );
                }}
            />

            {selectedModel ? (
                <Text style={styles.info}>Modèle choisi : {selectedModel}</Text>
            ) : (
                <Text style={styles.info}>Aucun modèle sélectionné</Text>
            )}

            <Text style={styles.sectionTitle}>Choisir un clip</Text>

            {/* bouton choisir un fichier du téléphone */}
            <TouchableOpacity style={styles.sourceButton} onPress={pickFromPhone}>
                <Text style={styles.sourceText}>Depuis le téléphone</Text>
            </TouchableOpacity>

            {/* liste de mes enregistrements (vue Record) */}
            <Text style={styles.subLabel}>Mes enregistrements :</Text>
            <FlatList
                data={recordings}
                keyExtractor={(item) => item.id}
                style={styles.clipList}
                renderItem={({ item }) => {
                    const isSelected = selectedClip && selectedClip.uri === item.uri;
                    return (
                        <TouchableOpacity
                            style={[styles.clipRow, isSelected && styles.clipRowSelected]}
                            onPress={() => setSelectedClip({ uri: item.uri, label: item.name })}
                        >
                            <Text>{item.name}</Text>
                        </TouchableOpacity>
                    );
                }}
            />

            {selectedClip ? (
                <Text style={styles.info}>Clip choisi : {selectedClip.label}</Text>
            ) : (
                <Text style={styles.info}>Aucun clip choisi</Text>
            )}


            {/* Bouton d'envoi : désactivé pendant le calcul */}
            <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSend}
                disabled={loading}
            >
                <Text style={styles.sendText}>Envoyer au serveur</Text>
            </TouchableOpacity>

            {/* Indicateur affiché pendant le calcul du modèle */}
            {loading ? (
                <View style={styles.loadingZone}>
                    <ActivityIndicator size="large" color="#007aff" />
                    <Text style={styles.info}>Calcul en cours...</Text>
                </View>
            ) : null}

            {resultUri ? (
                <Text style={styles.info}>Résultat prêt ! Tu peux l'écouter.</Text>
            ) : null}

            {/* Boutons d'écoute : original (le clip choisi) et transformé (résultat) */}
            <View style={styles.playRow}>
                <TouchableOpacity
                    style={[styles.playBtn, !selectedClip && styles.playBtnDisabled]}
                    onPress={() => playUri(selectedClip.uri)}
                    disabled={!selectedClip}
                >
                    <Ionicons name="play" size={20} color="#fff" />
                    <Text style={styles.playBtnText}>Original</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.playBtn, !resultUri && styles.playBtnDisabled]}
                    onPress={() => playUri(resultUri)}
                    disabled={!resultUri}
                >
                    <Ionicons name="play" size={20} color="#fff" />
                    <Text style={styles.playBtnText}>Transformé</Text>
                </TouchableOpacity>
            </View>
        </View>

        
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    title: { fontSize: 20, fontWeight: "700", marginBottom: 20 },
    loadButton: {
        backgroundColor: "#007aff",
        padding: 12,
        borderRadius: 10,
        alignItems: "center",
    },
    loadText: { color: "#fff", fontWeight: "600" },
    modelList: { marginTop: 16, maxHeight: 50 },
    modelChip: {
        backgroundColor: "#f2f2f2",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 8,
    },
    modelChipSelected: { backgroundColor: "#007aff" },
    modelText: { color: "#333" },
    modelTextSelected: { color: "#fff", fontWeight: "600" },
    info: { marginTop: 16, color: "#555" },

    sectionTitle: { fontSize: 16, fontWeight: "700", marginTop: 24, marginBottom: 8 },
    sourceButton: {
       backgroundColor: "#5856d6",
       padding: 12,
       borderRadius: 10,
       alignItems: "center",
    },
    sourceText: { color: "#fff", fontWeight: "600" },
    subLabel: { marginTop: 16, color: "#555", marginBottom: 4 },
    clipList: { maxHeight: 140 },
    clipRow: {
        padding: 12,
        borderRadius: 8,
        backgroundColor: "#f2f2f2",
        marginBottom: 6,
    },
    clipRowSelected: { backgroundColor: "#cde4ff" },

    sendButton: {
       backgroundColor: "#34c759",
       padding: 14,
       borderRadius: 10,
       alignItems: "center",
       marginTop: 20,
    },
    sendText: { color: "#fff", fontWeight: "700", fontSize: 16 },
    loadingZone: { alignItems: "center", marginTop: 16 },

    playRow: { flexDirection: "row", justifyContent: "space-around", marginTop: 24 },
   playBtn: {
       flexDirection: "row",
       alignItems: "center",
       backgroundColor: "#007aff",
       paddingHorizontal: 24,
       paddingVertical: 12,
       borderRadius: 10,
   },
   playBtnDisabled: { backgroundColor: "#b0b0b0" },
   playBtnText: { color: "#fff", fontWeight: "600", marginLeft: 8 },
});