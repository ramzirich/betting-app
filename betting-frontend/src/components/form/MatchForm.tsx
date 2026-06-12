import { useMemo, useState } from 'react';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { sports } from '@/data/sports';
import { findProvider, type ProviderId } from '@/data/models';
import { TeamSelect } from './TeamSelect';
import { ModelSelector } from './ModelSelector';
import { emptyFormValues, type MatchFormValues } from './formTypes';
import { matchFormStyles as sx } from './MatchForm.styles';

interface MatchFormProps {
  initialValues?: Partial<MatchFormValues>;
  loading?: boolean;
  /** Per-provider API keys, kept in App and persisted to localStorage. */
  apiKeys: Record<ProviderId, string>;
  onApiKeysChange: (keys: Record<ProviderId, string>) => void;
  onSubmit: (values: MatchFormValues) => void;
}

interface FieldErrors {
  teamA?: string;
  teamB?: string;
  date?: string;
}

export function MatchForm({
  initialValues,
  loading,
  apiKeys,
  onApiKeysChange,
  onSubmit,
}: MatchFormProps) {
  const [values, setValues] = useState<MatchFormValues>({
    ...emptyFormValues,
    ...initialValues,
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  const sport = useMemo(
    () => sports.find((s) => s.id === values.sportId) ?? sports[0],
    [values.sportId],
  );

  function patch(partial: Partial<MatchFormValues>) {
    setValues((v) => ({ ...v, ...partial }));
  }

  function handleProviderChange(providerId: ProviderId) {
    // Reset the model to the provider's first option when switching providers.
    const firstModel = findProvider(providerId).models[0]?.id ?? '';
    patch({ providerId, modelId: firstModel });
  }

  function swapTeams() {
    patch({ teamA: values.teamB, teamB: values.teamA });
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!values.teamA) next.teamA = 'Pick a team';
    if (!values.teamB) next.teamB = 'Pick a team';
    if (!values.date) next.date = 'Date is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleApiKeyChange(key: string) {
    onApiKeysChange({ ...apiKeys, [values.providerId]: key });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) onSubmit({ ...values, apiKey: apiKeys[values.providerId] ?? '' });
  }

  return (
    <Paper component="form" elevation={0} sx={sx.root} onSubmit={handleSubmit}>
      <Box sx={sx.header}>
        <Typography variant="h6">New Prediction</Typography>
        <Typography variant="body2" color="text.secondary">
          Configure the match and let the analyst model break down every market.
        </Typography>
      </Box>

      <Stack spacing={2.5}>
        <TextField
          select
          fullWidth
          label="Sport"
          value={values.sportId}
          onChange={(e) => patch({ sportId: e.target.value, teamA: null, teamB: null })}
        >
          {sports.map((s) => (
            <MenuItem key={s.id} value={s.id} disabled={!s.enabled}>
              <Box component="span" sx={sx.sportIcon}>
                {s.icon}
              </Box>
              {s.label}
              {!s.enabled && (
                <Typography component="span" variant="caption" sx={sx.soon}>
                  soon
                </Typography>
              )}
            </MenuItem>
          ))}
        </TextField>

        <Box sx={sx.teamsRow}>
          <TeamSelect
            label="Team A (Home)"
            value={values.teamA}
            options={sport.teams}
            excludeName={values.teamB?.name}
            error={errors.teamA}
            onChange={(t) => patch({ teamA: t })}
          />
          <Tooltip title="Swap teams">
            <span>
              <IconButton onClick={swapTeams} sx={sx.swapBtn} aria-label="swap teams">
                <SwapHorizRoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
          <TeamSelect
            label="Team B (Away)"
            value={values.teamB}
            options={sport.teams}
            excludeName={values.teamA?.name}
            error={errors.teamB}
            onChange={(t) => patch({ teamB: t })}
          />
        </Box>

        <DatePicker
          label="Match date *"
          value={values.date}
          onChange={(d) => patch({ date: d })}
          slotProps={{
            textField: {
              fullWidth: true,
              required: true,
              error: Boolean(errors.date),
              helperText: errors.date,
            },
          }}
        />

        <TextField
          label="Notes (optional)"
          placeholder="e.g. only over 1.5 goals, key injuries, live form…"
          value={values.notes}
          onChange={(e) => patch({ notes: e.target.value })}
          multiline
          minRows={2}
          maxRows={5}
          fullWidth
        />

        <Divider sx={sx.divider} />

        <ModelSelector
          providerId={values.providerId}
          modelId={values.modelId}
          apiKey={apiKeys[values.providerId] ?? ''}
          onProviderChange={handleProviderChange}
          onModelChange={(modelId) => patch({ modelId })}
          onApiKeyChange={handleApiKeyChange}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={loading}
          startIcon={<InsightsRoundedIcon />}
        >
          {loading ? 'Analysing…' : 'Analyse Match'}
        </Button>
      </Stack>
    </Paper>
  );
}
