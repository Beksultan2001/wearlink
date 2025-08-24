
import { AppBar, Toolbar, Typography, Box, Container, Button } from '@mui/material'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { currentAuth, logout, initDemoData } from '../storage'
import { useEffect } from 'react'

export default function AppLayout() {
  const navigate = useNavigate()
  const auth = currentAuth()
  const loc = useLocation()

  useEffect(() => {
    initDemoData()
  }, [])

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fafafa' }}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ borderBottom: '1px solid #eee' }}>
        <Toolbar sx={{ maxWidth: 1140, mx: 'auto', width: '100%' }}>
          <Typography variant="h5" sx={{ fontWeight: 800, flex: 1, color: 'text.primary' }}>WearLink</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button color="primary" onClick={() => navigate('/v/AB12CD')}>Публичная страница</Button>
            {auth ? (
              <>
                <Button onClick={() => navigate('/edit')}>Редактировать</Button>
                <Button onClick={() => { logout(); navigate('/login') }}>Выход</Button>
              </>
            ) : (
              <Button onClick={() => navigate('/login')} disabled={loc.pathname === '/login'}>Войти</Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }} className="container-narrow">
        <Outlet />
      </Container>
    </Box>
  )
}
