import { useState } from "react"
import "../styles/loading-page.css"

export default function LoadingPage({loadingStage}){
 return (<div className="textContainer">
    <h2>{loadingStage}</h2>
 </div>
 )
}