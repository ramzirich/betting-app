import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { useColorMode } from '@/theme/ColorModeContext';
import { appHeaderStyles as sx } from './AppHeader.styles';

/** Sticky top bar: brand mark, tagline, and the dark/light mode toggle. */
export function AppHeader() {
  const { mode, toggle } = useColorMode();
  const isDark = mode === 'dark';

  return (
    <AppBar position="sticky" elevation={0} color="transparent" sx={sx.bar}>
      <Toolbar sx={sx.toolbar}>
        <Box sx={sx.brand}>
          <Box sx={sx.logo}>B</Box>
          <Box>
            <Typography variant="h6" sx={sx.title}>
              BetTracker
            </Typography>
            <Typography variant="caption" color="text.secondary">
              AI match predictions
            </Typography>
          </Box>
          <Chip label="Beta" size="small" color="primary" variant="outlined" sx={sx.beta} />
        </Box>

        <Box sx={{ flex: 1 }} />

        <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton onClick={toggle} sx={sx.toggle} aria-label="toggle colour mode">
            {isDark ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
