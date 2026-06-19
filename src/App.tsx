import { useGameStore } from './store/useGameStore';
import { RecipeSelectPage } from './components/RecipeSelect/RecipeSelectPage';
import { GamePage } from './pages/GamePage';
import { ResultScreen } from './components/ResultScreen/ResultScreen';

function App() {
  const gamePhase = useGameStore((state) => state.gamePhase);

  return (
    <div className="min-h-screen bg-slate-900">
      {gamePhase === 'menu' && <RecipeSelectPage />}
      {gamePhase === 'brewing' && <GamePage />}
      {gamePhase === 'result' && <ResultScreen />}
    </div>
  );
}

export default App;
