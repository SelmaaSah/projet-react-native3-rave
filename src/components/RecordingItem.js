import { useState } from "react";
   import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
   import { Ionicons } from "@expo/vector-icons";
   import { Audio } from "expo-av";

   export default function RecordingItem(props) {
       const recording = props.recording;
       const onDelete = props.onDelete;

       const [sound, setSound] = useState(null);
       const [isPlaying, setIsPlaying] = useState(false);

       // Joue ou met en pause cet enregistrement.
       async function togglePlay() {
           try {
               if (sound && isPlaying) {
                   await sound.pauseAsync();
                   setIsPlaying(false);
                   return;
               }
               if (sound && !isPlaying) {
                   await sound.playAsync();
                   setIsPlaying(true);
                   return;
               }
               const { sound: newSound } = await Audio.Sound.createAsync(
                   { uri: recording.uri },
                   { shouldPlay: true }
               );
               setSound(newSound);
               setIsPlaying(true);
               newSound.setOnPlaybackStatusUpdate((status) => {
                   if (status.isLoaded && status.didJustFinish) {
                       setIsPlaying(false);
                       newSound.unloadAsync();
                       setSound(null);
                   }
               });
           } catch (error) {
               Alert.alert("Erreur", "Lecture impossible.");
           }
       }

       return (
           <View style={styles.row}>
               <Text style={styles.name}>{recording.name}</Text>
               <View style={styles.actions}>
                   <TouchableOpacity onPress={togglePlay} style={styles.iconButton}>
                       <Ionicons
                           name={isPlaying ? "pause" : "play"}
                           size={22}
                           color="#007aff"
                       />
                   </TouchableOpacity>
                   <TouchableOpacity onPress={() => onDelete(recording)} style={styles.iconButton}>
                       <Ionicons name="trash" size={22} color="#ff3b30" />
                   </TouchableOpacity>
               </View>
           </View>
       );
   }

   const styles = StyleSheet.create({
       row: {
           flexDirection: "row",
           alignItems: "center",
           justifyContent: "space-between",
           paddingVertical: 12,
           paddingHorizontal: 16,
           borderBottomWidth: 1,
           borderBottomColor: "#eee",
       },
       name: { fontSize: 16, flex: 1 },
       actions: { flexDirection: "row" },
       iconButton: { marginLeft: 16 },
   });