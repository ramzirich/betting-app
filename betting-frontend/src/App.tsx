import { useCallback, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';

import { AppHeader } from '@/components/layout/AppHeader';
import { EmptyState } from '@/components/layout/EmptyState';
import { MatchForm } from '@/components/form/MatchForm';
import { ResultsView } from '@/components/results/ResultsView';
import { emptyFormValues, type MatchFormValues } from '@/components/form/formTypes';

import { sports } from '@/data/sports';
import { findProvider, type ProviderId } from '@/data/models';
import { worldCupTeams } from '@/data/worldCupTeams';
import { mockPrediction } from '@/data/mockPrediction';
import { normalizePrediction } from '@/utils/normalizePredictions';
import type { NormalizedPrediction } from '@/types/prediction';
import {
  fetchPrediction,
  loadApiKeys,
  saveApiKey,
  PredictionError,
} from '@/api/predictionService';
import { appStyles as sx } from './App.styles';

interface RunResult {
  prediction: NormalizedPrediction;
  values: MatchFormValues;
  isDemo: boolean;
}

const teamByName = (name: string) => worldCupTeams.find((t) => t.name === name)!;

// The Canada vs Bosnia fixture the bundled sample describes.
const demoValues: MatchFormValues = {
  ...emptyFormValues,
  teamA: teamByName('Canada'),
  teamB: teamByName('Bosnia and Herzegovina'),
  date: new Date(2026, 5, 12),
};

function demoResult(): RunResult {
  return {
    prediction: normalizePrediction(mockPrediction, { teamA: 'Canada', teamB: 'Bosnia and Herzegovina' }),
    values: demoValues,
    isDemo: true,
  };
}

export default function App() {
  const [apiKeys, setApiKeys] = useState<Record<ProviderId, string>>(loadApiKeys);
  const [result, setResult] = useState<RunResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApiKeysChange = useCallback((keys: Record<ProviderId, string>) => {
    setApiKeys(keys);
    (Object.keys(keys) as ProviderId[]).forEach((p) => saveApiKey(p, keys[p]));
  }, []);

  async function handleSubmit(values: MatchFormValues) {
    setLoading(true);
    setError(null);
    try {
      const raw = await fetchPrediction({ values, apiKey: values.apiKey });
      const prediction = normalizePrediction(raw, {
        teamA: values.teamA?.name ?? 'Team A',
        teamB: values.teamB?.name ?? 'Team B',
      });
      setResult({ prediction, values, isDemo: false });
    } catch (e) {
      const message =
        e instanceof PredictionError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Something went wrong calling the model.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const meta = useMemo(() => {
    if (!result) return { sportLabel: '', modelLabel: '' };
    const sport = sports.find((s) => s.id === result.values.sportId) ?? sports[0];
    const provider = findProvider(result.values.providerId);
    const model = provider.models.find((m) => m.id === result.values.modelId);
    return {
      sportLabel: sport.label,
      modelLabel: `${provider.label} · ${model?.label ?? ''}`.trim(),
    };
  }, [result]);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <AppHeader />
      <Box component="main" sx={sx.main}>
        <Box sx={sx.layout}>
          <Box sx={sx.formColumn}>
            <MatchForm
              initialValues={result?.values}
              loading={loading}
              apiKeys={apiKeys}
              onApiKeysChange={handleApiKeysChange}
              onSubmit={handleSubmit}
            />
          </Box>

          <Box sx={sx.resultsColumn}>
            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setError(null)}>
                <AlertTitle>Prediction failed</AlertTitle>
                {error}
              </Alert>
            )}

            {result && result.values.teamA && result.values.teamB ? (
              <>
                {result.isDemo && (
                  <Alert
                    severity="info"
                    icon={<ScienceRoundedIcon />}
                    sx={{ mb: 2, borderRadius: 3 }}
                  >
                    Showing bundled demo data (Canada vs Bosnia). Enter teams, a date and an API key,
                    then <strong>Analyse Match</strong> for a live prediction.
                  </Alert>
                )}
                <ResultsView
                  prediction={result.prediction}
                  teamA={result.values.teamA}
                  teamB={result.values.teamB}
                  date={result.values.date}
                  sportLabel={meta.sportLabel}
                  modelLabel={meta.modelLabel}
                />
              </>
            ) : (
              <Stack spacing={3} sx={{ height: '100%' }}>
                <EmptyState />
                <Box sx={{ textAlign: 'center' }}>
                  <Button variant="outlined" onClick={() => setResult(demoResult())}>
                    Load demo prediction
                  </Button>
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                    Preview the UI without an API key
                  </Typography>
                </Box>
              </Stack>
            )}
          </Box>
        </Box>
      </Box>

      <Backdrop open={loading} sx={{ zIndex: (t) => t.zIndex.drawer + 1, color: '#fff' }}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress color="inherit" />
          <Typography>Analysing the match…</Typography>
        </Stack>
      </Backdrop>
    </LocalizationProvider>
  );
}
