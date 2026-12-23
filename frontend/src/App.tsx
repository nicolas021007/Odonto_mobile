import { ToastProvider } from './components/ui/Toast';
import { Rotas } from './routes/rotas';

function App() {
  return (
    <ToastProvider>
      <Rotas />
    </ToastProvider>
  );
}

export default App;
