import {createRoot} from 'react-dom/client';
import App from './App';
import './web.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('웹 앱을 표시할 영역을 찾을 수 없습니다.');
}

createRoot(container).render(<App />);
