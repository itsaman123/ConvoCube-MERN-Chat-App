import React, { useState, useEffect } from "react";
import axios from "axios";
import styled from "styled-components";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import ConvoCubeLogo from "../components/ConvoCubeLogo";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { loginRoute } from "../utils/APIRoutes";
import ThreeBackground from "../components/three/ThreeBackground";
import {
  SpotlightCard,
  SplitText,
  BlurText,
  Magnet,
  ClickSpark,
} from "../components/reactbits";

export default function Login() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ username: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toastOptions = {
    position: "bottom-right",
    autoClose: 6000,
    pauseOnHover: true,
    draggable: true,
    theme: "light",
  };

  useEffect(() => {
    if (localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)) {
      navigate("/");
    }
  }, [navigate]);

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
  };

  const validateForm = () => {
    const { username, password } = values;
    if (username === "" || password === "") {
      toast.error("Username and Password are required.", toastOptions);
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (validateForm()) {
      try {
        setIsSubmitting(true);
        const { username, password } = values;
        const { data } = await axios.post(loginRoute, {
          username,
          password,
        });
        if (data.status === false) {
          toast.error(data.msg, toastOptions);
        }
        if (data.status === true) {
          localStorage.setItem(
            process.env.REACT_APP_LOCALHOST_KEY,
            JSON.stringify(data.user)
          );
          navigate("/");
        }
      } catch (err) {
        toast.error("Unable to sign in. Please try again.", toastOptions);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <>
      <ThreeBackground intensity={1} />
      <ClickSpark sparkColor="#2563EB">
        <PageWrapper>
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: "100%", maxWidth: "430px", zIndex: 2 }}
          >
            <SpotlightCard>
              <Form onSubmit={handleSubmit}>
                <div className="brand">
                  <div className="logo-badge">
                    <ConvoCubeLogo size={42} />
                  </div>
                  <div className="brand-text">
                    <h1>
                      <SplitText text="ConvoCube" delay={0.04} />
                    </h1>
                    <p className="subtitle">
                      <BlurText text="Welcome back to your workspace" />
                    </p>
                  </div>
                </div>

                <div className="fields">
                  <div className="input-group">
                    <label htmlFor="username">Username</label>
                    <input
                      id="username"
                      type="text"
                      placeholder="Enter your username"
                      name="username"
                      onChange={handleChange}
                      min="3"
                      autoComplete="username"
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="password">Password</label>
                    <input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      name="password"
                      onChange={handleChange}
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                <Magnet style={{ width: "100%" }} strength={0.18}>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Signing In..." : "Sign In"}
                  </motion.button>
                </Magnet>

                <span className="footer-link">
                  Don't have an account?{" "}
                  <Link to="/register">Create one</Link>
                </span>
              </Form>
            </SpotlightCard>
          </motion.div>
        </PageWrapper>
      </ClickSpark>
      <ToastContainer />
    </>
  );
}

const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem;
  position: relative;
  z-index: 1;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 2.75rem 2.5rem;

  @media (max-width: 480px) {
    padding: 2rem 1.5rem;
    gap: 1.25rem;
  }

  .brand {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.85rem;
    text-align: center;

    .logo-badge {
      width: 68px;
      height: 68px;
      border-radius: 20px;
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      border: 1px solid rgba(37, 99, 235, 0.22);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 24px -6px rgba(37, 99, 235, 0.25);
      img {
        height: 42px;
        width: auto;
      }
    }

    h1 {
      color: #0f172a;
      font-weight: 800;
      font-size: 1.85rem;
      letter-spacing: -0.02em;
    }

    .subtitle {
      color: #64748b;
      font-size: 0.92rem;
      font-weight: 500;
    }
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;

    label {
      font-size: 0.82rem;
      font-weight: 600;
      color: #334155;
      letter-spacing: 0.01em;
    }

    input {
      background: #f8fafc;
      padding: 0.88rem 1rem;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      color: #0f172a;
      width: 100%;
      font-size: 0.95rem;
      transition: border-color 0.2s ease, box-shadow 0.2s ease,
        background-color 0.2s ease;

      &::placeholder {
        color: #94a3b8;
      }

      &:focus {
        background: #ffffff;
        border-color: #2563eb;
        box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        outline: none;
      }
    }
  }

  button {
    width: 100%;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    padding: 0.95rem 1.5rem;
    border: none;
    font-weight: 600;
    cursor: pointer;
    border-radius: 12px;
    font-size: 0.98rem;
    letter-spacing: 0.01em;
    box-shadow: 0 10px 22px -6px rgba(37, 99, 235, 0.45);
    transition: box-shadow 0.2s ease, filter 0.2s ease;

    &:hover:not(:disabled) {
      filter: brightness(1.06);
      box-shadow: 0 14px 28px -6px rgba(37, 99, 235, 0.55);
    }

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }

  .footer-link {
    color: #64748b;
    text-align: center;
    font-size: 0.9rem;

    a {
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
      transition: color 0.2s;
      &:hover {
        color: #1d4ed8;
        text-decoration: underline;
      }
    }
  }
`;
