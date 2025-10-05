import { useState } from 'react'
import './App.css'
import "./Conversor.css";


function Conversor() {

  const [textoAVoz, setTextoAVoz] = useState('')
  const [vozATexto, setVozATexto] = useState('')


  function CambiarTexto(evento) {
    setTextoAVoz(evento.target.value)
  }

  function convertirTextoAVoz() {
    const synth = window.speechSynthesis
    const utterThis = new SpeechSynthesisUtterance(textoAVoz)
    synth.speak(utterThis)
  }

  function resultado(event) {
    setVozATexto(event.results[0][0].transcript)
  }

  function grabarVozATexto() {
    const recognition = new window.webkitSpeechRecognition()
    recognition.lang = 'es-ES'
    recognition.start()
    recognition.onresult = resultado
  }


  return (
    <>
   <div className="Conversor">
  <h1 className="titulo">CONVERSOR TTS Y STT</h1>

  <h3 className="subtitulo-voz">Texto a Voz</h3>
  <input type="text" id="textoAVoz" value={textoAVoz} onChange={CambiarTexto} />
  <button onClick={convertirTextoAVoz}>Convertir</button>

  <h3 className="subtitulo-texto">Voz a Texto</h3>
  <button onClick={grabarVozATexto}>Grabar</button>
  <p>{vozATexto}</p>
</div>


    </>
  );
}

export default Conversor;