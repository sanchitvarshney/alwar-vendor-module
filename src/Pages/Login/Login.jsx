import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginAuth } from "../../Features/loginSlice.js/loginSlice";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Logo from "../../Components/Logo";
import { alwar } from "../../theme";

const Login = () => {
  document.title = "IMS Login";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, message, loading } = useSelector((state) => state.login);
  const [inpVal, setInpVal] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const inputHandler = (name, value) =>
    setInpVal((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const { username, password } = inpVal;
    if (username === "" && password === "") {
      toast.error("Please fill the field");
    } else if (username === "") {
      toast.error("username Field is Empty");
    } else if (password === "") {
      toast.error("password fill is empty");
    } else {
      dispatch(loginAuth({ username, password }));
    }
  };

  useEffect(() => {
    if (message?.length > 0 && user) {
      navigate("/jobwork-analysis");
    }
  }, [user, message, navigate]);

  return (
    <Box sx={{ minHeight: "100vh", display: "flex" }}>
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          p: 6,
          color: alwar.onBrand,
          background: `linear-gradient(155deg, ${alwar.brand2} 0%, ${alwar.brand} 70%)`,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Logo />
          <Box>
            <Typography variant="h6" color="#fff" lineHeight={1.2}>
              IMS (Alwar)
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.7 }}>
              Vendor Portal
            </Typography>
          </Box>
        </Stack>
        <Box>
          <Typography variant="h3" fontWeight={700} color="#fff" gutterBottom>
            Stay in sync with
            <br />
            <Box component="span" sx={{ color: alwar.highlight }}>
              your job work stock.
            </Box>
          </Typography>
          <Typography sx={{ opacity: 0.8, maxWidth: 420 }}>
            Track job work orders, component consumption and inventory movement in one place.
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.7 }}>
          Performance &amp; security by{" "}
          <Link href="https://www.mscorpres.com" sx={{ color: alwar.highlight }}>
            MSCorpres Automation Pvt. Ltd.
          </Link>
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
          bgcolor: "background.default",
          backgroundImage:
            "radial-gradient(circle at 12% 18%, rgba(13,148,137,0.10) 0, transparent 40%), radial-gradient(circle at 88% 82%, rgba(32,54,36,0.10) 0, transparent 42%)",
        }}
      >
        <Paper
          variant="outlined"
          sx={{
            width: "100%",
            maxWidth: 420,
            p: { xs: 3, sm: 4 },
            borderRadius: "20px",
            borderColor: alwar.border,
            boxShadow: "0 24px 60px -24px rgba(16,40,30,0.35), 0 2px 6px rgba(16,40,30,0.06)",
          }}
        >
          <Typography variant="h5" gutterBottom>
            Welcome back
          </Typography>
          <Typography color="text.secondary" mb={3}>
            Sign in to continue to IMS (Alwar)
          </Typography>
          <form onSubmit={handleSubmit} autoComplete="off">
            <Stack spacing={2.5}>
              <TextField
                label="Username / Mobile / CRN Number"
                value={inpVal.username}
                onChange={(e) => inputHandler("username", e.target.value)}
                autoFocus
              />
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                value={inpVal.password}
                onChange={(e) => inputHandler("password", e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton edge="end" onClick={() => setShowPassword((s) => !s)}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ height: 46, borderRadius: "10px" }}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : "Sign in"}
              </Button>
            </Stack>
          </form>
        </Paper>
      </Box>
    </Box>
  );
};

export default Login;
