export type Question = {
  q: string;
  opts: { text: string; right: boolean; msg: string; dmg: number }[];
  explanation: string;
};

export const generateQuestion = (chap: string): Question => {
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  let q = "";
  let opts: Question['opts'] = [];
  let explanation = "";

  if (chap === "6.1") {
    const n = rand(30, 100);
    const sigma = rand(5, 20);
    q = `You are building a 95% Confidence Interval. Sample size is ${n}. You know the population standard deviation is ${sigma}. Which formula do you use?`;
    opts = [
      { text: "E = z_c * (σ / √n)", right: true, dmg: 40, msg: "Perfect block. Z is used when σ is known." },
      { text: "E = t_c * (s / √n)", right: false, dmg: 0, msg: "You used T but you have σ. Slime melts you." },
      { text: "n = p̂q̂(z_c / E)²", right: false, dmg: 0, msg: "Not a proportion problem." }
    ];
    explanation = `Since the population standard deviation (σ) is known (${sigma}), we use the Z-distribution for the margin of error.`;
  } else if (chap === "6.2") {
    const n = rand(15, 29);
    const s = rand(2, 10);
    q = `T-Rex bites! Estimate the true mean using a sample of ${n} with sample standard deviation s=${s}.`;
    opts = [
      { text: "E = z_c * (σ / √n)", right: false, dmg: 0, msg: "You lack σ. Z-test fails." },
      { text: "E = t_c * (s / √n)", right: true, dmg: 50, msg: "T-Phalanx holds! T is for sample data." },
      { text: "z = (x̄ - μ) / (σ/√n)", right: false, dmg: 0, msg: "That is for hypothesis testing, not estimating." }
    ];
    explanation = `We only have the sample standard deviation (s=${s}), so we must use the T-distribution.`;
  } else if (chap === "6.3") {
    const p = (rand(10, 90) / 100).toFixed(2);
    q = `Calculate the minimum sample size to capture this phantom's proportion if prior estimate p̂ is ${p}.`;
    opts = [
      { text: "n = ((z_c * σ) / E)²", right: false, dmg: 0, msg: "Phantom laughs. That formula is for averages." },
      { text: "n = p̂q̂(z_c / E)²", right: true, dmg: 60, msg: "Captured! p̂ and q̂ lock the phantom down." },
      { text: "E = t_c * (s / √n)", right: false, dmg: 0, msg: "T-distribution does not work on percentages." }
    ];
    explanation = `For proportions, sample size requires the p̂q̂ formula.`;
  } else if (chap === "7.2") {
    const mu = rand(80, 120);
    const sigma = rand(10, 25);
    q = `Destroy his null hypothesis that μ=${mu}. You have perfect data (σ=${sigma}).`;
    opts = [
      { text: "z = (x̄ - μ) / (σ/√n)", right: true, dmg: 70, msg: "Z-Strike! Claim shattered." },
      { text: "t = (x̄ - μ) / (s/√n)", right: false, dmg: 0, msg: "Why use T when you know σ? Chad parries." },
      { text: "z = (p̂ - p) / √(pq/n)", right: false, dmg: 0, msg: "Bruh. We are testing a mean, not a proportion." }
    ];
    explanation = `Testing a mean with known population standard deviation (σ) requires a Z-test.`;
  } else if (chap === "7.3") {
    const mu = rand(180, 250);
    const s = rand(15, 40);
    q = `Test Joe's claim that his bench is μ=${mu}. You only have sample stats (s=${s}).`;
    opts = [
      { text: "z = (x̄ - μ) / (σ/√n)", right: false, dmg: 0, msg: "No σ = no Z-test for means. Joe benches you." },
      { text: "z = (p̂ - p) / √(pq/n)", right: false, dmg: 0, msg: "This is for percentages. Wake up." },
      { text: "t = (x̄ - μ) / (s/√n)", right: true, dmg: 80, msg: "T-Cleave! You proved his bench is cap." }
    ];
    explanation = `Testing a mean with unknown population standard deviation (only s) requires a T-test.`;
  } else if (chap === "7.4") {
    const p = (rand(1, 5) / 100).toFixed(2);
    q = `Whale claims the 5-star drop rate is p=${p}. Test this claim with a sample.`;
    opts = [
      { text: "t = (x̄ - μ) / (s/√n)", right: false, dmg: 0, msg: "Averages? We are talking drop rates here." },
      { text: "z = (p̂ - p) / √(pq/n)", right: true, dmg: 100, msg: "Prop-Smite! Proportions always use Z!" },
      { text: "E = z_c * √((p̂q̂)/n)", right: false, dmg: 0, msg: "That builds an interval. We need to TEST a claim." }
    ];
    explanation = `Hypothesis testing for proportions always uses the Z-test.`;
  } else if (chap === "8.1") {
    q = `The cultist presents observed frequencies of gacha pulls. Test if they fit the expected distribution.`;
    opts = [
      { text: "χ² = Σ((O - E)² / E)", right: true, dmg: 120, msg: "Chi-Square Blast! Goodness of fit confirmed." },
      { text: "t = (x̄ - μ) / (s/√n)", right: false, dmg: 0, msg: "This is for means, not categorical frequencies." },
      { text: "r = (1/(n-1)) * Σ(z_x * z_y)", right: false, dmg: 0, msg: "That's correlation." }
    ];
    explanation = `Goodness of fit for categorical data uses the Chi-Square (χ²) test.`;
  } else if (chap === "9.1") {
    q = `The Leviathan demands you find the strength of the linear relationship between ATK and Crit DMG.`;
    opts = [
      { text: "χ² = Σ((O - E)² / E)", right: false, dmg: 0, msg: "That's for categories." },
      { text: "r = (1/(n-1)) * Σ(z_x * z_y)", right: true, dmg: 150, msg: "LinReg Beam! Correlation calculated." },
      { text: "z = (p̂ - p) / √(pq/n)", right: false, dmg: 0, msg: "Proportions? No." }
    ];
    explanation = `The correlation coefficient (r) measures the strength of a linear relationship.`;
  } else {
    // Fallback
    q = "Solve for X.";
    opts = [{text: "X", right: true, dmg: 10, msg: "ok"}, {text: "Y", right: false, dmg: 0, msg: "no"}];
  }

  // Shuffle options
  opts = opts.sort(() => Math.random() - 0.5);

  return { q, opts, explanation };
};
