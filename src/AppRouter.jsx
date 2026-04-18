import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { OverviewPage } from './pages/OverviewPage'
import { ToolPage } from './pages/ToolPage'

function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/tool" element={<ToolPage />} />
      </Routes>
    </Router>
  )
}

export default AppRouter
