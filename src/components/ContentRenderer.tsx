
import { Box, Typography, Card, CardContent } from '@mui/material'
import { User } from '../types'

export default function UserContentRenderer({ user }: { user: User }) {
  if (user.visible === false) {
    return <Typography color="text.secondary">Контент скрыт владельцем</Typography>
  }
  
  if (user.ContentType === 'Text') {
    return (
      <Card elevation={0} className="card">
        <CardContent>
          <Typography variant="h5" sx={{ fontFamily: 'Georgia, Times, serif', fontWeight: 700, mb: 1 }}>
            {user.Text}
          </Typography>
          <Typography color="text.secondary">—</Typography>
        </CardContent>
      </Card>
    )
  }
  
  if (user.ContentType === 'Image') {
    return (
      <Box>
        {user.ImageUrl ? (
          <img src={user.ImageUrl} className="media" alt="content" />
        ) : (
          <Box className="media" sx={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.100' }}>
            <Typography color="text.secondary">Изображение не загружено</Typography>
          </Box>
        )}
      </Box>
    )
  }
  
  // Video
  return (
    <Box>
      {user.VideoUrl ? (
        <video src={user.VideoUrl} className="media" controls playsInline />
      ) : (
        <Box className="media" sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.100' }}>
          <Typography color="text.secondary">Видео не загружено</Typography>
        </Box>
      )}
    </Box>
  )
}
