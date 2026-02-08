import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'
import PlanPage from './pages/PlanPage'
import SpotsPage from './pages/SpotsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="plan" element={<PlanPage />} />
          <Route path="spots" element={<SpotsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
