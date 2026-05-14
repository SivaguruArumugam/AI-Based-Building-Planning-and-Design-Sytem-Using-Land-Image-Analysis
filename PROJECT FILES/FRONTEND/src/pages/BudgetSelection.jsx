import { useLocation, useNavigate } from "react-router-dom";
import "./Step2_2D.css";

export default function BudgetSelection(){

const { state } = useLocation();

const navigate = useNavigate();

if (!state)
return <h2>Invalid Flow</h2>;

const selectBudget = (budget)=>{

navigate("/step2-2d/models", {

state:{

...state,

budget

}

});

};

return(

<div className="twoD-wrapper">

<div className="twoD-card">

<h2>Select Construction Budget</h2>


<div className="model-grid">


<div className="model-card">

<h3>Classic</h3>

<button

onClick={()=>selectBudget("Classic")}

>

Select Classic

</button>

</div>


<div className="model-card">

<h3>Modern</h3>

<button

onClick={()=>selectBudget("Modern")}

>

Select Modern

</button>

</div>


<div className="model-card">

<h3>Luxury</h3>

<button

onClick={()=>selectBudget("Luxury")}

>

Select Luxury

</button>

</div>


</div>

</div>

</div>

);

}