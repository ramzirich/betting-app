import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

interface OddsNoteBannerProps {
  note: string;
}

/** Disclaimer banner explaining which odds are verified vs model-estimated. */
export function OddsNoteBanner({ note }: OddsNoteBannerProps) {
  return (
    <Alert
      severity="info"
      icon={<InfoOutlinedIcon />}
      variant="outlined"
      sx={{
        borderRadius: 3,
        alignItems: 'flex-start',
        '& .MuiAlert-message': { lineHeight: 1.6 },
      }}
    >
      <AlertTitle sx={{ fontWeight: 700 }}>About these odds</AlertTitle>
      {note}
    </Alert>
  );
}
