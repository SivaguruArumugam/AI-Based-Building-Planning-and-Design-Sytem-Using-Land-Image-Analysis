import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./InteriorPremium.css";

export default function InteriorDynamic(){

const { state } = useLocation();

const navigate = useNavigate();

if(!state?.selectedModel){

return <h2>No 3D Model Selected</h2>;

}


/* GET FINAL 3D MODEL */

const { selectedModel, budget } = state;



/* AI ANALYSIS */

const analyze3DModel = () => {

const type = budget?.toLowerCase() || "modern";


/* DYNAMIC DATABASE */

const database = {

modern: {

Hall: {

Sofa: [

"sofa1.jpg",

"sofa2.jpg",

"sofa3.jpg",

"sofa4.jpg"

],

TV: [

"tv1.jpg",

"tv2.jpg",

"tv3.jpg"

]

},

Bedroom: {

Bed: [

"bed1.jpg",

"bed2.jpg",

"bed3.jpg"

],

Wardrobe: [

"wardrobe1.jpg",

"wardrobe2.jpg"

]

},

Kitchen: {

Cabinet: [

"kitchen1.jpg",

"kitchen2.jpg"

]

}

},



luxury: {

Hall: {

Sofa: [

"luxury-sofa1.jpg",

"luxury-sofa2.jpg"

],

Chandelier: [

"chandelier1.jpg",

"chandelier2.jpg"

]

},

Bedroom: {

Bed: [

"luxury-bed1.jpg",

"luxury-bed2.jpg"

]

}

},



classic: {

Hall: {

Sofa: [

"classic-sofa1.jpg",

"classic-sofa2.jpg"

]

}

}

};


return database[type] || database.modern;

};



const aiInterior = analyze3DModel();



/* STATE */

const [selection, setSelection] = useState({});


useEffect(()=>{

const initial = {};

Object.keys(aiInterior).forEach(room=>{

initial[room]={};

Object.keys(aiInterior[room]).forEach(item=>{

initial[room][item]=0;

});

});

setSelection(initial);

},[]);



/* CHANGE INTERIOR */

const changeItem = (room,item,index)=>{

setSelection({

...selection,

[room]:{

...selection[room],

[item]:index

}

});

};



return(

<div className="premium-wrapper">


<h1>

AI Generated Interior Based on Your 3D Model

</h1>



{/* SHOW FINAL 3D */}

<div className="model-preview">

<img src={selectedModel.img}

alt="Final 3D"

/>

</div>



{/* ROOMS */}

{

Object.keys(aiInterior).map(room=>(

<div key={room}

className="room-card">


<h2>{room}</h2>



{

Object.keys(aiInterior[room]).map(item=>(

<div key={item}>


<h4>{item}</h4>


<div className="furniture-grid">


{

aiInterior[room][item].map((img,index)=>(

<div

key={index}

className="furniture-item"

onClick={()=>changeItem(room,item,index)}

style={{

border:

selection[room]?.[item]===index

? "3px solid cyan"

: ""

}}

>


<img

src={`/interior/${img}`}

onError={(e)=>{

e.target.src="/images/sample.jpg";

}}

/>


<p>

Option {index+1}

</p>


</div>

))

}


</div>


</div>

))

}


</div>

))}



<button

className="premium-btn"

onClick={()=>navigate("/color-lighting-custom",

{ state: selection }

)}

>

Confirm Interior

</button>



</div>

);

}