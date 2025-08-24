
import { Typography, TextField, Button, Paper, Stack, InputAdornment } from '@mui/material'
import { useState } from 'react'
import { login } from '../storage'
import { useNavigate } from 'react-router-dom'
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

export default function Login() {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const navigate = useNavigate()

  const handleLogin = async () => {
    
    if (!id || !password) return
    try {
      await login(id, password)
      navigate('/edit')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Ошибка входа')
    }
  }

  const openCode = () => {
    if (code) navigate('/v/' + code.toUpperCase())
  }

  // useEffect(() => {
  //   testDemo()
  // }, [])

  return (
    <Paper className="card" elevation={0}>
      <Stack spacing={3}>
        <Typography variant="h4" align="center">Войти</Typography>
        <TextField label="ID" fullWidth value={id} onChange={e => setId(e.target.value)} 
        InputProps={{
          endAdornment: (
            <InputAdornment position="end" sx={{ cursor: 'pointer' }} onClick={() => alert('QR code scanner')}>
              <QrCodeScannerIcon />
            </InputAdornment>
          ),
        }} />
        <TextField label="Пароль" type="password" fullWidth value={password} onChange={e => setPassword(e.target.value)} />
        <Button variant="contained" onClick={handleLogin} size="large">Войти</Button>
        {/* <Stack direction="row" justifyContent="flex-end">
          <Link component="button" variant="body2" onClick={() => alert('Аккаунт создаётся автоматически при первом входе.')}>Создать аккаунт</Link>
        </Stack> */}
        {/* <Stack direction="row" spacing={1} alignItems="center">
          <TextField label="Код футболки" placeholder="AB12CD" value={code} onChange={e => setCode(e.target.value)} />
          <Button variant="outlined" onClick={openCode}>Открыть</Button>
        </Stack> */}
      </Stack>
    </Paper>
  )
}
