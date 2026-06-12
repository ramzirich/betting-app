import { useState } from 'react';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import { providers, findProvider, type ProviderId } from '@/data/models';
import { modelSelectorStyles as sx } from './ModelSelector.styles';

interface ModelSelectorProps {
  providerId: ProviderId;
  modelId: string;
  apiKey: string;
  onProviderChange: (id: ProviderId) => void;
  onModelChange: (id: string) => void;
  onApiKeyChange: (key: string) => void;
}

const KEY_HELP: Record<ProviderId, { url: string; label: string }> = {
  claude: { url: 'https://console.anthropic.com/settings/keys', label: 'console.anthropic.com' },
  chatgpt: { url: 'https://platform.openai.com/api-keys', label: 'platform.openai.com' },
};

/** Provider toggle (Claude / ChatGPT), model dropdown, and the provider API key. */
export function ModelSelector({
  providerId,
  modelId,
  apiKey,
  onProviderChange,
  onModelChange,
  onApiKeyChange,
}: ModelSelectorProps) {
  const provider = findProvider(providerId);
  const [showKey, setShowKey] = useState(false);
  const help = KEY_HELP[providerId];

  return (
    <Stack spacing={1.5}>
      <Typography variant="overline" sx={sx.sectionLabel}>
        AI Model
      </Typography>

      <ToggleButtonGroup
        exclusive
        fullWidth
        value={providerId}
        onChange={(_, next: ProviderId | null) => next && onProviderChange(next)}
        sx={sx.toggleGroup}
      >
        {providers.map((p) => (
          <ToggleButton key={p.id} value={p.id} sx={sx.toggle}>
            <Box component="span" sx={sx.toggleIcon}>
              {p.icon}
            </Box>
            {p.label}
            {p.tier === 'free' && <Chip label="free" size="small" color="secondary" sx={sx.tierChip} />}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <TextField
        select
        fullWidth
        label="Model"
        value={modelId}
        onChange={(e) => onModelChange(e.target.value)}
      >
        {provider.models.map((m) => (
          <MenuItem key={m.id} value={m.id}>
            <Stack>
              <Typography variant="body2" fontWeight={600}>
                {m.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {m.hint}
              </Typography>
            </Stack>
          </MenuItem>
        ))}
      </TextField>

      <TextField
        fullWidth
        type={showKey ? 'text' : 'password'}
        label={`${provider.label} API key`}
        value={apiKey}
        onChange={(e) => onApiKeyChange(e.target.value)}
        placeholder={providerId === 'claude' ? 'sk-ant-…' : 'sk-…'}
        autoComplete="off"
        helperText={
          <>
            Stored only in your browser. Get one at{' '}
            <Link href={help.url} target="_blank" rel="noopener">
              {help.label}
            </Link>
            .
          </>
        }
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <KeyRoundedIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <Tooltip title={showKey ? 'Hide' : 'Show'}>
                <IconButton onClick={() => setShowKey((s) => !s)} edge="end" size="small">
                  {showKey ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
                </IconButton>
              </Tooltip>
            </InputAdornment>
          ),
        }}
      />
    </Stack>
  );
}
