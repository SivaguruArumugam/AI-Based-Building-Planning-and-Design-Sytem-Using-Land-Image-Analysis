import { useLocation, useNavigate } from "react-router-dom";
import "./Step2_2D.css";

export default function Step2_2D_Models() {

const { state } = useLocation();

const navigate = useNavigate();


/* SAFETY CHECK */

if (!state?.budget)

return (

<div className="twoD-wrapper">

<h2>Please select budget first</h2>

</div>

);



const budget = state.budget.toLowerCase();



/* DYNAMIC MODEL GENERATOR */

const generateModels = (type, count) => {

return Array.from({ length: count }, (_, i) => ({

id: `${type}-${i+1}`,

name: `${type.toUpperCase()} Model ${i+1}`,

img: `/models/${type}/${(i % 10) + 1}.jpg`

}));

};



/* SAMPLE DATABASE */

const modelsDatabase = {

classic: generateModels("classic", 50),

modern: generateModels("modern", 50),

luxury: generateModels("luxury", 50)

};



const models = modelsDatabase[budget] || [];



/* MODEL SELECT → INTERIOR NAVIGATION */

const selectModel = (model) => {

navigate("/interior-aii", {

state: {

selectedModel: model,


buildingType: "house",


configType: model.name,


budget: budget,


rooms: [

{ name: "Hall" },

{ name: "Kitchen" },

{ name: "Bedroom" },

{ name: "Bathroom" }

]

}

});

};



return (

<div className="twoD-wrapper">

<div className="twoD-card">


<h2>

Select Your {budget.toUpperCase()} House Model

</h2>


<p>

AI Recommended Models Based on Your Budget

</p>



<div className="model-grid">


{models.map((model) => (

<div key={model.id} className="model-card">


<img

src={model.img}

alt={model.name}

onError={(e) => {

e.target.src = "/images/sample-house.jpg";

}}

/>


<h3>

{model.name}

</h3>


<button

className="select-btn"

onClick={() => selectModel(model)}

>

Select Model

</button>


</div>

))}


</div>



</div>

</div>

);

}