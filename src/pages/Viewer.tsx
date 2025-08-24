
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Box, Typography, Stack, Button, Paper } from '@mui/material'
import { getUser, incrementUserViews, User } from '../storage'
import UserContentRenderer from '../components/ContentRenderer'

export default function Viewer() {
  const { code = '' } = useParams()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const loadUser = async () => {
      const u = await getUser(code || '')
      setUser(u)
      if (u) {
        await incrementUserViews(code || '')
      }
    }
    loadUser()
  }, [code])

  if (!user) {
    return <Typography>Пользователь {code} не найден.</Typography>
  }

  const updated = user.updatedAt ? dayjs(user.updatedAt).format('DD.MM.YYYY HH:mm') : 'Неизвестно'

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: 'WearLink', text: 'Смотри мой WearLink', url })
      } else {
        await navigator.clipboard.writeText(url)
        alert('Ссылка скопирована')
      }
    } catch {}
  }

  return (
    <Paper className="card" elevation={0}>
      <Stack spacing={2}>
        <Typography variant="h5" align="center" sx={{ fontWeight: 800 }}>WearLink</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <span className="code-badge">Пользователь: {user.id.toUpperCase()}</span>
        </Box>

        <UserContentRenderer user={user} />

        <div className="viewer-actions">
          <Button fullWidth variant="contained" onClick={share}>Поделиться</Button>
          <Button fullWidth variant="outlined" onClick={() => alert('Жалоба отправлена (мок)')}>Пожаловаться</Button>
        </div>

        <Typography color="text.secondary" align="center">
          {/* {user.Seen} просмотров · Обновлено {updated} */}
        </Typography>
      </Stack>
    </Paper>
  )
}
