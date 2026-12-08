import { createTheme } from "@mui/material/styles";

// Alwar IMS palette (matches Alwar-ims-frontend)
export const alwar = {
  brand: "#1d252c", // charcoal: sidebar, primary buttons
  brand2: "#2b3640", // lighter charcoal for gradients
  brandHover: "#2e3a45",
  brandActive: "#12171c",
  accent: "#0d9489", // teal: active states, links, focus
  accentDark: "#0b7a71",
  accentSoft: "#e6f6f4",
  highlight: "#7fe0d4", // mint text/icons on charcoal
  onBrand: "#eaf5f1",
  bg: "#f4f7f5",
  text: "#1f2a24",
  muted: "#6b7570",
  border: "#e6ebe8",
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: alwar.accent,
      dark: alwar.accentDark,
      light: alwar.highlight,
      contrastText: "#fff",
    },
    secondary: { main: alwar.brand2 },
    background: { default: alwar.bg, paper: "#ffffff" },
    text: { primary: alwar.text, secondary: alwar.muted },
    divider: alwar.border,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
    fontSize: 13,
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: alwar.bg } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8 },
        containedPrimary: {
          backgroundColor: alwar.brand,
          "&:hover": { backgroundColor: alwar.brandHover },
          "&:active": { backgroundColor: alwar.brandActive },
        },
      },
    },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderColor: alwar.border } },
    },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
});

export default theme;
