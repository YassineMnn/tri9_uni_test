import React,{createContext,useContext,useCallback,useEffect,useState} from 'react';
import {View,Text,Pressable,TextInput,ScrollView,StyleSheet,Alert,Image,StatusBar,Platform,ActivityIndicator,KeyboardAvoidingView} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {NavigationContainer,DarkTheme,useNavigation,useFocusEffect} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';
import Picker from '@react-native-community/datetimepicker';
import Storage from '@react-native-async-storage/async-storage';
import api,* as service from './src/services/api';

const Stack=createNativeStackNavigator(), Tab=createBottomTabNavigator();
const Session=createContext(null);
const ink='#06152F',card='#0D2450',blue='#1766DE',sky='#8AC0FF',mint='#55E1BA',muted='#A8BBDD',white='#F5F9FF';
const s=StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center',gap:10},
  page:{paddingHorizontal:19,paddingTop:18,paddingBottom:42,gap:17},
  card:{backgroundColor:card,borderColor:'#203E6A',borderWidth:1,padding:17,borderRadius:23,gap:14},
  title:{color:white,fontSize:32,fontWeight:'800',letterSpacing:-1},
  h:{color:white,fontWeight:'700',fontSize:18},
  small:{color:muted,fontSize:14,lineHeight:21},
  label:{fontSize:12,fontWeight:'700',letterSpacing:1.3,color:sky},
  input:{fontSize:16,paddingHorizontal:14,paddingVertical:13,color:white,backgroundColor:'#081B3B',borderWidth:1,borderColor:'#2A4877',borderRadius:14,minHeight:50},
  button:{backgroundColor:blue,minHeight:50,borderRadius:16,paddingHorizontal:13,paddingVertical:11,justifyContent:'center'},
  pill:{borderRadius:20,paddingHorizontal:14,paddingVertical:11,backgroundColor:'#173765'},
  logo:{width:50,height:50,borderRadius:15},
  line:{height:1,backgroundColor:'#254571'},
  center:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:ink}
});
const cities=['Casablanca','El Jadida','Azemmour','Berrechid','Benslimane','Mohammedia','Rabat','Meknès','Fès','Marrakech','Agadir','Tanger','Al Hoceïma','Béni Mellal','Kénitra','Tétouan','Salé','Oujda','Safi','Settat','Essaouira'];
const format=d=>new Date(d).toLocaleString('fr-FR',{timeZone:'Africa/Casablanca',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const message=e=>e.response?.data?.message||e.message||'Réessayez plus tard.';
const fail=e=>Alert.alert('Tri9UNI',message(e));
function Icon({name,size=20,color=sky}){return <Ionicons name={name} size={size} color={color}/>}
function Action({text,onPress,icon='arrow-forward',soft=false,busy=false}){
 return <Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={({pressed})=>[s.row,s.button,soft&&{backgroundColor:'#19396A'},(pressed||busy)&&{opacity:.65}]}>
  {busy?<ActivityIndicator color={white}/>:<><Text style={[s.h,{fontSize:15,flexShrink:1}]}>{text}</Text><Icon name={icon} color={white} size={18}/></>}
 </Pressable>
}
function Field({label,value,set,...props}){
 return <View style={{gap:6}}><Text style={s.small}>{label}</Text>
  <TextInput accessibilityLabel={label} style={s.input} placeholderTextColor="#829BC1" value={value} onChangeText={set} maxLength={120} {...props}/>
 </View>
}
function Chips({data,selected,choose}){
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:7}}>
 {data.map(x=><Pressable key={x} onPress={()=>choose(x)} style={[s.pill,x===selected&&{backgroundColor:blue}]}><Text style={{color:white,fontWeight:'600'}}>{x}</Text></Pressable>)}
 </ScrollView>
}
function Page({title,tag='TRI9UNI',children}){
 return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:ink}}>
 <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
 <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets={false}>
 <View style={[s.row,{justifyContent:'space-between'}]}>
 <View style={{gap:6,flex:1}}><Text style={s.label}>{tag}</Text><Text style={s.title}>{title}</Text></View>
 <Image source={require('./assets/icon.png')} style={s.logo}/></View>
 {children}</ScrollView></KeyboardAvoidingView></SafeAreaView>
}
function useTask(){
 const [busy,set]=useState(false);
 const run=async fn=>{if(busy)return;set(true);try{await fn()}catch(e){fail(e)}finally{set(false)}};
 return [busy,run];
}
function Auth(){
 const {enter}=useContext(Session);
 const [register,toggle]=useState(false),[email,E]=useState(''),[password,P]=useState(''),[fullName,N]=useState(''),[phone,F]=useState('');
 const [busy,run]=useTask();
 const submit=()=>run(async()=>{
   if(!email.trim()||!password||(register&&(!fullName.trim()||password.length<8)))throw Error('Complétez les champs requis. Choisissez au moins 8 caractères à l’inscription.');
   const data=register?await service.registerUser({email,password,fullName,phone}):await service.loginUser(email,password);
   await enter(data.user);
 });
 return <Page tag="TRI9UNI   /   MAROC" title={register?'Créer un compte':'Ensemble,\nvers le campus.'}>
 <Text style={s.small}>Partage tes trajets et tes frais avec les étudiants de ta ville.</Text>
 <View style={s.card}>
 {register&&<><Field label="Nom complet" value={fullName} set={N}/><Field label="Téléphone (facultatif)" value={phone} set={F} keyboardType="phone-pad" maxLength={30}/></>}
 <Field label="Adresse e-mail" value={email} set={E} autoCapitalize="none" autoCorrect={false} keyboardType="email-address"/>
 <Field label="Mot de passe" value={password} set={P} secureTextEntry autoCapitalize="none"/>
 <Action text={register?'Créer mon compte':'Me connecter'} busy={busy} onPress={submit}/>
 </View>
 <Action soft icon="person-outline" text={register?'Déjà inscrit ? Connexion':'Nouveau ? Créer un compte'} onPress={()=>toggle(!register)}/>
 </Page>
}
function Places({q,patch}){
 const {prefs}=useContext(Session);
 const [key,K]=useState('departure');
 const list=[...new Set([...(prefs.places||[]),...cities])];
 return <>
 <Field label="Départ" placeholder="Ville ou quartier" value={q.departure} set={departure=>patch({departure})} onFocus={()=>K('departure')}/>
 <Pressable style={s.row} onPress={()=>patch({arrival:q.departure,departure:q.arrival})}><Icon name="swap-vertical"/><Text style={{color:sky}}>Inverser les lieux</Text></Pressable>
 <Field label="Arrivée" placeholder="Destination" value={q.arrival} set={arrival=>patch({arrival})} onFocus={()=>K('arrival')}/>
 <Text style={s.small}>Choix rapide · {key==='departure'?'départ':'arrivée'}</Text>
 <Chips data={list} selected={q[key]} choose={v=>{patch({[key]:v});K(key==='departure'?'arrival':'departure')}}/>
 </>
}
function DateControl({value,set,publish=false}){
 const [mode,M]=useState(null);
 return <>
 <Action soft icon="calendar-outline" text={value?(publish?format(value):day(value)):'Toutes les dates'} onPress={()=>M('date')}/>
 {publish?<Action soft text="Régler l’heure" icon="time-outline" onPress={()=>M('time')}/>:value&&<Action soft text="Retirer la date" icon="close" onPress={()=>set(null)}/>}
 {!!mode&&<Picker key={mode} mode={mode} value={value||new Date()} minimumDate={mode==='date'?new Date():undefined} themeVariant="dark" display={Platform.OS==='ios'?'spinner':'default'} onChange={(event,d)=>{
   if(Platform.OS!=='ios')M(null);
   if(d&&event.type!=='dismissed')set(d);
 }}/>}
 {mode&&Platform.OS==='ios'&&<Action text="Valider" onPress={()=>{set(value||new Date());M(null)}}/>}
 </>
}
function Ride({ride,details=false,own=false}){
 const navigation=useNavigation();
 const {prefs,save}=useContext(Session);
 const fav=prefs.favorites||[], liked=fav.some(x=>String(x.id)===String(ride.id));
 return <View style={s.card}>
 <View style={s.row}><Icon name="time-outline"/><Text style={[s.small,{flex:1}]}>{format(ride.departure_at)}</Text>
 <Text style={[s.h,{color:mint}]}>{Number(ride.price)} DH</Text>
 {!own&&<Pressable hitSlop={9} accessibilityLabel="Favori" onPress={()=>save({favorites:liked?fav.filter(x=>String(x.id)!==String(ride.id)):[ride,...fav]}).catch(fail)}><Icon name={liked?'heart':'heart-outline'} color={liked?'#FF7997':muted} size={25}/></Pressable>}</View>
 <Pressable disabled={details||own} onPress={()=>navigation.navigate('Détails',{ride})} style={{gap:8}}>
 <View style={s.row}><Icon name="radio-button-on" color={mint}/><Text style={[s.h,{flex:1}]}>{ride.departure_city}</Text></View>
 <View style={s.row}><Icon name="location"/><Text style={[s.h,{flex:1}]}>{ride.arrival_city}</Text>{!details&&!own&&<Icon name="chevron-forward"/>}</View>
 <View style={s.line}/><View style={s.row}><Icon name="person-circle-outline"/><Text style={[s.small,{flex:1}]}>{ride.driver_name||'Conducteur'}</Text><Text style={s.small}>{ride.seats_available} place(s)</Text></View>
 </Pressable></View>
}
const blank={departure:'',arrival:'',seats:'1',maxPrice:'',date:null};
function Home({navigation}){
 const {prefs,save}=useContext(Session);
 const [q,Q]=useState(()=>({...blank,...prefs.last})),[busy,run]=useTask();
 const patch=v=>Q(o=>({...o,...v}));
 function search(mode){
   run(async()=>{
    const departure=q.departure.trim(),arrival=q.arrival.trim();
    const f={date:q.date||undefined,maxPrice:q.maxPrice.trim().replace(',','.')||undefined,seats:q.seats};
    if(mode==='route'&&(!departure||!arrival))throw Error('Indiquez le départ et la destination.');
    const answer=mode==='route'?(await api.get('/graph/route',{params:{from:departure,to:arrival,...f}})).data:await service.searchTrips({departure,arrival,...f});
    const places=[...new Set([departure,arrival,...(prefs.places||[])].filter(Boolean))].slice(0,8);
    await save({last:q,places});
    navigation.navigate('Résultats',{answer,mode});
   });
 }
 return <Page title="Où vas-tu ?" tag="TRI9UNI   /   RECHERCHE">
 <View style={s.card}><Places q={q} patch={patch}/>
 <DateControl value={q.date?new Date(q.date+'T12:00:00'):null} set={v=>patch({date:v?day(v):null})}/>
 <Text style={s.small}>Places disponibles au minimum</Text>
 <Chips data={['1','2','3','4','5','6']} selected={q.seats} choose={seats=>patch({seats})}/>
 <Field label="Prix maximal par trajet (DH)" value={q.maxPrice} set={maxPrice=>patch({maxPrice})} keyboardType="decimal-pad" placeholder="Sans limite"/>
 <Action text="Rechercher" icon="search" busy={busy} onPress={()=>search('direct')}/>
 <Action soft text="Explorer les itinéraires" icon="git-branch-outline" busy={busy} onPress={()=>search('route')}/>
 <Pressable onPress={()=>Q(blank)}><Text style={[s.small,{textAlign:'center'}]}>Réinitialiser les filtres</Text></Pressable>
 </View>
 <Action soft text="Conducteurs déjà rencontrés" icon="people-outline" onPress={()=>run(async()=>navigation.navigate('Résultats',{answer:(await api.get('/graph/recommendations')).data,mode:'direct'}))}/>
 <Text style={s.h}>Mes favoris · {(prefs.favorites||[]).length}</Text>
 {(prefs.favorites||[]).map(r=><Ride key={r.id} ride={r}/>)}
 </Page>
}
function Results({route}){
 const {answer,mode}=route.params;
 return <Page title={mode==='route'?'Itinéraire':answer.length+' trajet(s)'} tag="RÉSULTATS">
 {mode==='route'?<>
 <Text style={s.h}>{answer.cities.join(' → ')}</Text>
 <Text style={s.small}>Dès {answer.estimatedPrice} DH par personne. Chaque tronçon se réserve séparément. Vérifiez les heures d’arrivée avec les conducteurs avant de réserver.</Text>
 {answer.legs.map(l=><View key={l.from} style={{gap:12}}><Text style={s.label}>{l.from} → {l.to}</Text>{l.rides.map(r=><Ride key={r.id} ride={r}/>)}</View>)}
 </>:answer.length?answer.map(r=><Ride key={r.id} ride={r}/>):<Text style={s.small}>Aucun trajet disponible pour le moment.</Text>}
 </Page>
}
function Details({route,navigation}){
 const {ride}=route.params;
 const [busy,run]=useTask();
 return <Page title="Ton trajet"><Ride ride={ride} details/>
 <Text style={s.small}>Une place par personne. Le conducteur confirme le point de rendez-vous. Les disponibilités sont revérifiées à la réservation.</Text>
 <Action text="Réserver une place" busy={busy} onPress={()=>run(async()=>{await service.bookTrip(ride.id);navigation.popToTop();Alert.alert('Réservation confirmée','Retrouve ton trajet dans Réservations.')})}/></Page>
}
function Publish({route,navigation}){
 const ride=route.params?.ride;
 const [q,Q]=useState({departure:ride?.departure_city||'',arrival:ride?.arrival_city||''});
 const [date,D]=useState(ride?new Date(ride.departure_at):new Date(Date.now()+86400000));
 const [price,P]=useState(String(ride?.price??'')),[seats,S]=useState(String(ride?.seats_available||1)),[busy,run]=useTask();
 const submit=()=>run(async()=>{
   const amount=price.trim().replace(',','.');
   if(!/^\d{1,8}(\.\d{1,2})?$/.test(amount))throw Error('Saisissez un prix valide en DH.');
   const data={departureCity:q.departure,arrivalCity:q.arrival,departureAt:date.toISOString(),price:Number(amount),seatsAvailable:Number(seats)};
   if(ride){await service.updateTrip(ride.id,data);navigation.goBack()}
   else{await service.createTrip(data);Q({departure:'',arrival:''});P('');S('1');navigation.navigate('Trajets')}
   Alert.alert(ride?'Trajet modifié':'Trajet publié');
 });
 return <Page title={ride?'Modifier le trajet':'Proposer un trajet'} tag="CONDUCTEUR">
 <View style={s.card}>
 <Text style={s.small}>Pour un trajet urbain, indique deux quartiers distincts.</Text>
 <Places q={q} patch={v=>Q(old=>({...old,...v}))}/>
 <DateControl value={date} set={D} publish/>
 <Text style={s.small}>Affichage en heure du Maroc. Le sélecteur suit le fuseau du téléphone.</Text>
 <Field label="Prix par personne (DH)" keyboardType="decimal-pad" value={price} set={P}/>
 <Text style={s.small}>Places proposées</Text>
 <Chips data={['1','2','3','4','5','6']} selected={seats} choose={S}/>
 <Action text={ride?'Enregistrer':'Publier'} busy={busy} onPress={submit}/>
 </View></Page>
}
function useLoad(fetcher){
 const [data,update]=useState(null),[error,E]=useState(''),[n,N]=useState(0);
 useFocusEffect(useCallback(()=>{
   let live=true;E('');update(null);
   fetcher().then(d=>{if(live)update(d)}).catch(e=>{if(live)E(message(e))});
   return ()=>{live=false};
 },[fetcher,n]));
 const reload=()=>N(x=>x+1);
 return [data,error?<><Text style={s.small}>{error}</Text><Action text="Réessayer" onPress={reload}/></>:<ActivityIndicator color={sky}/>,reload];
}
function MyTrips({navigation}){
 const [list,state,reload]=useLoad(service.getMyTrips);
 return <Page title="Mes trajets" tag="CONDUCTEUR">
 {!list?state:!list.length?<Text style={s.small}>Aucun trajet publié.</Text>:list.map(r=><View key={r.id} style={{gap:9}}>
 <Ride ride={r} own/>
 {Date.parse(r.departure_at)>Date.now()&&<><Action soft text="Modifier" icon="pencil" onPress={()=>navigation.navigate('Modifier',{ride:r})}/>
 <Action soft text="Retirer le trajet" icon="trash-outline" onPress={()=>Alert.alert('Retirer ce trajet ?',r.departure_city+' → '+r.arrival_city,[{text:'Non'},{text:'Retirer',style:'destructive',onPress:()=>service.deleteTrip(r.id).then(reload).catch(fail)}])}/></>}
 </View>)}
 </Page>
}
function Booking({b,reload}){
 const [rating,R]=useState(''),[comment,C]=useState(''),[busy,run]=useTask(),[done,finish]=useState(false);
 return <View style={s.card}>
 <Text style={s.h}>{b.departure_city} → {b.arrival_city}</Text>
 <Text style={s.small}>{format(b.departure_at)} · {b.price} DH · {b.driver_name}</Text>
 {b.status!=='confirmed'?<Text style={s.small}>Annulée</Text>:Date.parse(b.departure_at)>Date.now()?
 <Action soft icon="close" text="Annuler la réservation" busy={busy} onPress={()=>Alert.alert('Libérer la place ?','Cette réservation sera annulée.',[{text:'Retour'},{text:'Confirmer',onPress:()=>run(async()=>{await service.cancelBooking(b.booking_id);reload()})}])}/>:
 done||b.reviewed?<Text style={{color:mint}}>Avis envoyé</Text>:<>
 <Text style={s.small}>Note du conducteur sur 5</Text>
 <Chips data={['1','2','3','4','5']} selected={rating} choose={R}/>
 <Field label="Commentaire facultatif" value={comment} set={C} maxLength={1000} multiline/>
 <Action text="Envoyer mon avis" icon="star" busy={busy} onPress={()=>run(async()=>{
   if(!rating)throw Error('Choisissez une note.');
   await service.createTripReview(b.trip_id,Number(rating),comment);finish(true);
 })}/></>}
 </View>
}
function Reservations(){
 const [list,state,reload]=useLoad(service.getMyBookings);
 return <Page title="Réservations" tag="PASSAGER">
 {!list?state:!list.length?<Text style={s.small}>Aucune réservation.</Text>:list.map(b=><Booking b={b} key={b.booking_id} reload={reload}/>)}
 </Page>
}
async function loadProfile(){
 const p=await service.getProfile();
 return {...p,reviews:await service.getUserReviews(p.id)};
}
function EditProfile({p}){
 const [fullName,N]=useState(p.full_name),[phone,F]=useState(p.phone||''),[prefs,P]=useState((p.preferences||[]).join(', ')),[busy,run]=useTask();
 return <>
 <View style={s.card}><Text style={s.label}>{p.email}</Text>
 <Field label="Nom complet" value={fullName} set={N}/>
 <Field label="Téléphone" value={phone} set={F} keyboardType="phone-pad" maxLength={30}/>
 <Field label="Préférences séparées par des virgules" value={prefs} set={P} placeholder="Musique, bagages, non-fumeur"/>
 <Action text="Enregistrer" busy={busy} onPress={()=>run(async()=>{
   if(!fullName.trim())throw Error('Nom requis.');
   await service.updateProfile({fullName,phone,preferences:prefs.split(',').map(v=>v.trim()).filter(Boolean)});
   Alert.alert('Profil enregistré');
 })}/></View>
 <Text style={s.h}>Avis reçus · {p.reviews.length}</Text>
 {p.reviews.map(r=><View style={s.card} key={r._id}><Text style={{color:mint}}>{'★'.repeat(r.rating)} · {r.reviewerName}</Text><Text style={s.small}>{r.comment||'Sans commentaire'}</Text></View>)}
 </>
}
function Profile(){
 const [p,state]=useLoad(loadProfile);
 const {exit}=useContext(Session);
 return <Page title="Mon profil">{p?<EditProfile p={p}/>:state}<Action text="Déconnexion" icon="log-out" soft onPress={exit}/></Page>
}
const tabs=[['Accueil',Home,'search'],['Publier',Publish,'add-circle'],['Trajets',MyTrips,'car'],['Réservations',Reservations,'ticket'],['Profil',Profile,'person']];
function Main(){
 return <Tab.Navigator screenOptions={{headerShown:false,tabBarStyle:{backgroundColor:'#091F42',borderTopColor:'#23436D'},tabBarActiveTintColor:mint,tabBarInactiveTintColor:muted,tabBarLabelStyle:{fontSize:10}}}>
 {tabs.map(([name,component,icon])=><Tab.Screen key={name} name={name} component={component} options={{tabBarIcon:({color,focused})=><Icon name={focused?icon:icon+'-outline'} color={color} size={23}/>}}/>)}
 </Tab.Navigator>
}
const theme={...DarkTheme,colors:{...DarkTheme.colors,background:ink,card:ink,text:white,primary:sky,border:ink}};
export default function App(){
 const [user,U]=useState(null),[prefs,V]=useState({}),[pending,B]=useState(true);
 const exit=async()=>{U(null);V({});await Storage.multiRemove(['tri9uni_user','tri9uni_token'])};
 const enter=async u=>{
   const raw=await Storage.getItem('tri9uni_prefs_'+u.id);
   let p={};try{p=JSON.parse(raw)||{}}catch{}
   await Storage.setItem('tri9uni_user',JSON.stringify(u));V(p);U(u);
 };
 const save=async patch=>{
   const next={...prefs,...patch};
   await Storage.setItem('tri9uni_prefs_'+user.id,JSON.stringify(next));V(next);
 };
 useEffect(()=>{
   const id=api.interceptors.response.use(v=>v,e=>{
     if(e.response?.status===401&&!e.config?.url?.startsWith('/auth/login'))exit().catch(fail);
     return Promise.reject(e);
   });
   (async()=>{try{if(await Storage.getItem('tri9uni_token'))await enter(await service.getCurrentUser())}catch(e){fail(e)}finally{B(false)}})();
   return ()=>api.interceptors.response.eject(id);
 },[]);
 return <SafeAreaProvider><StatusBar barStyle="light-content"/><Session.Provider value={{user,enter,exit,prefs,save}}>
 {pending?<View style={s.center}><ActivityIndicator color={mint}/></View>:<NavigationContainer theme={theme}>
 <Stack.Navigator screenOptions={{headerBackTitle:'Retour',headerShadowVisible:false}}>
 {user?<><Stack.Screen name="Tri9UNI" component={Main} options={{headerShown:false}}/>
 <Stack.Screen name="Résultats" component={Results}/><Stack.Screen name="Détails" component={Details}/><Stack.Screen name="Modifier" component={Publish}/></>:
 <Stack.Screen name="Connexion" component={Auth} options={{headerShown:false}}/>}
 </Stack.Navigator></NavigationContainer>}
 </Session.Provider></SafeAreaProvider>
}
