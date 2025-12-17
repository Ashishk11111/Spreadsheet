import Spreadsheet from "./components/Spreadsheet";
import './App.css'

function App() {
  // const [count, setCount] = useState(0)

  return (
    <div style={{ padding: "15px" }}>
      <h2>Spreadsheet Engine with Formula Evaluation</h2>
      <Spreadsheet />
    </div>
  );
}

export default App
