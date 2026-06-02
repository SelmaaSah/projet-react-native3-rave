import { NavigationContainer } from "@react-navigation/native";
   import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
   import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
   import { Provider } from "react-redux";
   import { PersistGate } from "redux-persist/integration/react";
   import { store, persistor } from "./src/store/store";
   import HomeScreen from "./src/screens/HomeScreen";
   import RecordScreen from "./src/screens/RecordScreen";
   import RaveScreen from "./src/screens/RaveScreen";

   const Tab = createMaterialTopTabNavigator();

   export default function App() {
       return (
           // provider rend le store Redux accessible partout
           <Provider store={store}>
               <PersistGate loading={null} persistor={persistor}>
                   <SafeAreaProvider>
                       <SafeAreaView style={{ flex: 1 }}>
                           <NavigationContainer>
                               <Tab.Navigator>
                                   <Tab.Screen name="Home" component={HomeScreen} />
                                   <Tab.Screen name="Record" component={RecordScreen} />
                                   <Tab.Screen name="RAVE" component={RaveScreen} />
                               </Tab.Navigator>
                           </NavigationContainer>
                       </SafeAreaView>
                   </SafeAreaProvider>
               </PersistGate>
            </Provider>
       );
   }  