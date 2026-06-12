import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import { flagEmoji, type Team } from '@/data/worldCupTeams';

interface TeamSelectProps {
  label: string;
  value: Team | null;
  options: Team[];
  /** Team selected in the sibling field, disabled here to prevent A vs A. */
  excludeName?: string;
  disabled?: boolean;
  error?: string;
  onChange: (team: Team | null) => void;
}

/** Reusable nation autocomplete with flag emojis — shared by both team fields. */
export function TeamSelect({
  label,
  value,
  options,
  excludeName,
  disabled,
  error,
  onChange,
}: TeamSelectProps) {
  return (
    <Autocomplete
      value={value}
      disabled={disabled}
      options={options}
      getOptionLabel={(o) => o.name}
      getOptionDisabled={(o) => o.name === excludeName}
      isOptionEqualToValue={(o, v) => o.name === v.name && o.code === v.code}
      onChange={(_, next) => onChange(next)}
      autoHighlight
      renderOption={(props, option) => {
        const { key, ...rest } = props as { key: string } & Record<string, unknown>;
        return (
          <Box component="li" key={`${option.name}-${option.code}`} {...rest} sx={{ gap: 1.25 }}>
            <span style={{ fontSize: 22, lineHeight: 1 }}>{flagEmoji(option.code)}</span>
            {option.name}
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required
          error={Boolean(error)}
          helperText={error}
          placeholder="Search nations…"
          InputProps={{
            ...params.InputProps,
            startAdornment: value ? (
              <span style={{ fontSize: 20, marginLeft: 6, marginRight: 2 }}>
                {flagEmoji(value.code)}
              </span>
            ) : (
              params.InputProps.startAdornment
            ),
          }}
        />
      )}
    />
  );
}
