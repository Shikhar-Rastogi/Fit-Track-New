import React, { useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Activity, Dumbbell, Flame } from "lucide-react";

/* ---------- Styles ---------- */

const Wrapper = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
`;

const Hero = styled.div`
  padding: 100px 20px;
  text-align: center;
  max-width: 1100px;
  margin: auto;
`;

const Title = styled.h1`
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 16px;

  span {
    color: ${({ theme }) => theme.primary};
  }

  @media (max-width: 768px) {
    font-size: 36px;
  }
`;

const Subtitle = styled.p`
  font-size: 18px;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 700px;
  margin: 0 auto 32px;
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
`;

const Button = styled.button`
  padding: 12px 26px;
  border-radius: 30px;
  border: none;
  font-size: 15px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;

  &.primary {
    background: ${({ theme }) => theme.primary};
    color: white;
  }

  &.secondary {
    background: transparent;
    color: ${({ theme }) => theme.primary};
    border: 1px solid ${({ theme }) => theme.primary};
  }

  &:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }
`;

const Features = styled.div`
  padding: 80px 20px;
  background: ${({ theme }) => theme.bg_secondary};
`;

const FeatureGrid = styled.div`
  max-width: 1100px;
  margin: auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
`;

const FeatureCard = styled.div`
  background: ${({ theme }) => theme.bg};
  padding: 28px;
  border-radius: 18px;
  box-shadow: 0px 10px 25px rgba(0, 0, 0, 0.08);
  text-align: center;
`;

const FeatureTitle = styled.h3`
  margin-top: 14px;
  font-size: 18px;
`;

const FeatureText = styled.p`
  margin-top: 8px;
  font-size: 14px;
  color: ${({ theme }) => theme.text_secondary};
`;

/* ---------- Component ---------- */

const LandingPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state.user);

  // ✅ Redirect logged-in users to dashboard
  useEffect(() => {
    if (currentUser) {
      navigate("/dashboard", { replace: true });
    }
  }, [currentUser, navigate]);

  return (
    <Wrapper>
      {/* ---------- HERO SECTION ---------- */}
      <Hero>
        <Title>
          Track Your <span>Fitness</span> Smarter 💪
        </Title>

        <Subtitle>
          FitTrack helps you monitor workouts, calories burned, progress trends,
          and even chat with your AI fitness coach — all in one place.
        </Subtitle>

        <ButtonGroup>
          <Button className="primary" onClick={() => navigate("/auth")}>
            Get Started
          </Button>

          <Button className="secondary" onClick={() => navigate("/auth")}>
            Login
          </Button>
        </ButtonGroup>
      </Hero>

      {/* ---------- FEATURES SECTION ---------- */}
      <Features>
        <FeatureGrid>
          <FeatureCard>
            <Activity size={36} color="#3b82f6" />
            <FeatureTitle>Workout Tracking</FeatureTitle>
            <FeatureText>
              Log workouts, reps, sets, duration and calories with ease.
            </FeatureText>
          </FeatureCard>

          <FeatureCard>
            <Flame size={36} color="#f97316" />
            <FeatureTitle>Calories Analytics</FeatureTitle>
            <FeatureText>
              Visualize daily and weekly calorie burn with smart insights.
            </FeatureText>
          </FeatureCard>

          <FeatureCard>
            <Dumbbell size={36} color="#22c55e" />
            <FeatureTitle>AI Fitness Coach</FeatureTitle>
            <FeatureText>
              Chat with your AI coach for workouts, recovery, and nutrition tips.
            </FeatureText>
          </FeatureCard>
        </FeatureGrid>
      </Features>
    </Wrapper>
  );
};

export default LandingPage;
