// Übungslevel des früheren Ebenen-Prototyps (V2.24.0–V2.35.x, Aufruf index.html?ebenen; seit V2.36.0 nicht mehr in der App).
// Bleiben als Prüffälle für Engine und Lösungszähler (tests/layers.test.cjs).
const PROTO_C={A:"#19e5ff",B:"#b28aff",C:"#ffbd59"};
const pS=(id,x,y,z,out)=>({id,x,y,z,out,color:PROTO_C[id]}),pT=(id,x,y,z,entry)=>({id,x,y,z,entry,color:PROTO_C[id]}),pW=(z,l)=>l.map(([x,y])=>({x,y,z}));
const PROTO_LAYERS=[
 {title:"Über die Brücke",cols:5,rows:5,layers:2,sources:[pS("A",0,2,0,1),pS("B",2,0,0,2)],targets:[pT("A",4,2,0,3),pT("B",2,4,0,0)],walls:[...pW(0,[[1,0],[3,4],[0,4]]),...pW(1,[[0,0],[4,4],[2,0],[2,1],[0,3]])],inventory:{straight:4,shaft:2},
  description:"Violett versperrt unten die Mitte. Führe Cyan per Schacht eine Ebene höher darüber hinweg.",
  hints:["Ein Schacht verbindet zwei Ebenen an derselben Stelle. Jedes Ende hat einen eigenen Anschluss, den du durch Antippen drehst.","Cyan braucht zwei Schächte: einen hinauf und einen wieder hinunter.","Cyan steigt direkt hinter der Quelle auf, quert oben geradeaus die Mitte und kommt direkt vor der Senke wieder herunter."]},
 {title:"Umweg über das Dach",cols:5,rows:5,layers:2,sources:[pS("A",0,0,0,1)],targets:[pT("A",4,4,0,3)],walls:[...pW(0,[[2,0],[2,1],[2,2],[2,3],[2,4],[0,3],[4,0]]),...pW(1,[[0,0],[1,2],[3,0],[4,2],[2,4],[0,4],[3,3],[3,2]])],inventory:{straight:2,elbow:3,shaft:2},
  description:"Eine Wand teilt die untere Ebene. Finde oben einen Weg und komme auf der anderen Seite wieder herunter.",
  hints:["Unten führt kein Weg durch die Mitte – der Strom muss nach oben.","Der obere Anschluss eines Schachts darf in jede Richtung zeigen, auch quer zur Richtung, in der der Strom unten ankam.","Cyan steigt direkt hinter der Quelle auf, macht oben mit zwei Bögen einen Haken über die Wand und kommt rechts davon wieder herunter. Unten geht es nach Süden und mit einem Bogen in die Senke."]},
 {title:"Kreuzverkehr",cols:5,rows:5,layers:2,sources:[pS("A",0,1,0,1),pS("B",2,0,0,2),pS("C",0,3,0,1)],targets:[pT("A",4,1,0,3),pT("B",2,4,0,0),pT("C",4,3,0,3)],walls:[...pW(0,[[3,0],[1,4],[0,0],[4,4]]),...pW(1,[[0,0],[4,0],[0,4],[4,4],[2,2],[3,3]])],inventory:{straight:5,elbow:2,shaft:4},
  description:"Drei Leitungen, zwei Kreuzungspunkte. Nur eine Farbe kann unten bleiben.",
  hints:["Wo sich zwei Leitungen kreuzen, muss eine davon eine Ebene höher.","Violett kann nicht nach oben ausweichen: Oben in der Mitte liegt ein Hindernis.","Cyan steigt direkt hinter der Quelle auf und kommt vor der Senke wieder herunter. Orange steigt ebenfalls sofort auf, läuft oben am unteren Rand entlang und kommt von unten in das Feld vor seiner Senke."]},
 {title:"Drei Etagen",cols:5,rows:5,layers:3,sources:[pS("A",0,2,0,1),pS("B",2,0,0,2),pS("C",2,0,1,2)],targets:[pT("A",4,2,0,3),pT("B",2,4,0,0),pT("C",2,4,1,0)],walls:[...pW(0,[[1,0],[3,0],[1,1],[3,1],[1,3],[3,3],[1,4],[3,4]]),...pW(1,[[1,0],[3,0],[1,3],[3,3],[1,4],[3,4],[0,2],[4,2],[3,1]]),...pW(2,[[2,1]])],inventory:{straight:5,elbow:2,shaft:4},
  description:"Violett läuft unten, Orange in der Mitte. Cyan muss beide kreuzen – eine Leitung braucht dafür das Dach.",
  hints:["Zwei Leitungen können sich nicht auf derselben Ebene kreuzen. Mit drei Ebenen kann eine dritte Farbe über beide hinweg.","Cyan kreuzt Violett eine Ebene höher. Dort ist dann Orange im Weg – Orange weicht nach ganz oben aus.","Orange biegt gleich hinter seiner Quelle nach Westen ab, steigt aufs Dach, läuft oben nach Süden, biegt nach Osten und kommt über seiner Senke wieder herunter."]}
];
module.exports={PROTO_LAYERS};
