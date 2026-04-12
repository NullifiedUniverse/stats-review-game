export type Question = {
  q: string;
  opts: { text: string; right: boolean; msg: string; dmg: number }[];
  explanation: string;
  element: 'Fire' | 'Water' | 'Earth';
};

export const generateQuestion = (chap: string): Question => {
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  let q = "";
  let opts: Question['opts'] = [];
  let explanation = "";
  let element: Question['element'] = 'Fire';

  // Randomize question format: 0 = Formula, 1 = Scenario, 2 = True/False
  const format = Math.random() > 0.7 ? (Math.random() > 0.5 ? 2 : 1) : 0;

  if (chap === "6.1") {
    element = 'Water';
    if (format === 0) {
      const n = rand(30, 100);
      const sigma = rand(5, 20);
      q = `The Sigma Slime jiggles aggressively! You gathered ${n} samples of its goo, and it accidentally leaked its population standard deviation (σ = ${sigma}). Which formula binds it into a 95% Confidence Interval?`;
      opts = [
        { text: "E = z_c * (σ / √n)", right: true, dmg: 40, msg: "Perfect block. Z is used when σ is known." },
        { text: "E = t_c * (s / √n)", right: false, dmg: 0, msg: "You used T but you have σ. The slime melts your notes." },
        { text: "n = p̂q̂(z_c / E)²", right: false, dmg: 0, msg: "Not a proportion problem." }
      ];
      explanation = `Since the population standard deviation (σ) is known (${sigma}), we use the Z-distribution for the margin of error.`;
    } else if (format === 1) {
      q = "A researcher knows the population standard deviation but only has a sample size of 25. Should they use the Z-distribution or T-distribution for a confidence interval?";
      opts = [
        { text: "Z-distribution", right: true, dmg: 45, msg: "Correct! Known sigma always implies Z." },
        { text: "T-distribution", right: false, dmg: 0, msg: "Incorrect. T is only for unknown sigma." },
        { text: "Neither", right: false, dmg: 0, msg: "Wrong." }
      ];
      explanation = "When the population standard deviation (σ) is known, the Z-distribution is appropriate regardless of sample size (assuming normality).";
    } else {
      q = "True or False: The margin of error (E) increases as the sample size (n) increases.";
      opts = [
        { text: "True", right: false, dmg: 0, msg: "No, n is in the denominator!" },
        { text: "False", right: true, dmg: 40, msg: "Correct! Larger samples mean smaller error." }
      ];
      explanation = "Sample size (n) is in the denominator of the margin of error formula, so increasing n decreases E.";
    }
  } else if (chap === "6.2") {
    element = 'Earth';
    if (format === 0) {
      const n = rand(15, 29);
      const s = rand(2, 10);
      q = `The T-Rex of Samples lunges! It only lets you see a sample of size ${n} and a sample standard deviation s = ${s}. How do you estimate its true mean?`;
      opts = [
        { text: "E = z_c * (σ / √n)", right: false, dmg: 0, msg: "You lack σ. The T-Rex chomps your Z-table." },
        { text: "E = t_c * (s / √n)", right: true, dmg: 50, msg: "T-Phalanx holds! T is for sample data when σ is unknown." },
        { text: "z = (x̄ - μ) / (σ/√n)", right: false, dmg: 0, msg: "That's for testing, not estimating." }
      ];
      explanation = `We only have the sample standard deviation (s=${s}) and n < 30, so we must use the T-distribution.`;
    } else if (format === 1) {
      q = "If you are using the T-distribution with a sample size of 20, what are the degrees of freedom (df)?";
      opts = [
        { text: "df = 19", right: true, dmg: 55, msg: "Correct! n - 1." },
        { text: "df = 20", right: false, dmg: 0, msg: "Wrong." },
        { text: "df = 21", right: false, dmg: 0, msg: "Wrong." }
      ];
      explanation = "Degrees of freedom for a single mean T-test is n - 1.";
    } else {
      q = "True or False: The T-distribution is wider and has 'heavier tails' than the Z-distribution.";
      opts = [
        { text: "True", right: true, dmg: 50, msg: "Correct! To account for the extra uncertainty of estimating sigma." },
        { text: "False", right: false, dmg: 0, msg: "Incorrect." }
      ];
      explanation = "The T-distribution is more spread out than the standard normal (Z) distribution to compensate for using the sample standard deviation (s).";
    }
  } else if (chap === "6.3") {
    element = 'Fire';
    if (format === 0) {
      const p = (rand(10, 90) / 100).toFixed(2);
      q = `The Percentage Phantom is flickering! You need to calculate the minimum sample size to capture its true proportion. Your scout's prior estimate p̂ is ${p}. Which spell works?`;
      opts = [
        { text: "n = ((z_c * σ) / E)²", right: false, dmg: 0, msg: "Phantom laughs. That's for averages." },
        { text: "n = p̂q̂(z_c / E)²", right: true, dmg: 60, msg: "Captured! Proportions require the p̂q̂ formula." },
        { text: "E = t_c * (s / √n)", right: false, dmg: 0, msg: "T-distribution is for means, not percentages." }
      ];
      explanation = `For proportions, sample size requires the p̂q̂ formula.`;
    } else if (format === 1) {
      q = "When no prior estimate of the population proportion (p) is available, what value should be used for p̂ to find the maximum possible sample size?";
      opts = [
        { text: "p̂ = 0.5", right: true, dmg: 65, msg: "Correct! 0.5 maximizes the p̂q̂ product." },
        { text: "p̂ = 0.1", right: false, dmg: 0, msg: "Wrong." },
        { text: "p̂ = 0.9", right: false, dmg: 0, msg: "Wrong." }
      ];
      explanation = "Using p̂ = 0.5 provides the most conservative (largest) sample size estimate.";
    } else {
      q = "True or False: In a proportion confidence interval, np and nq must both be at least 5 (or 10) to use the normal approximation.";
      opts = [
        { text: "True", right: true, dmg: 60, msg: "Correct! This ensures the distribution is approximately normal." },
        { text: "False", right: false, dmg: 0, msg: "Incorrect." }
      ];
      explanation = "This is the 'normality condition' or 'success-failure condition' for proportions.";
    }
  } else if (chap === "7.2") {
    element = 'Water';
    if (format === 0) {
      const mu = rand(80, 120);
      const sigma = rand(10, 25);
      q = `Sigma Chad claims his average bench is exactly μ = ${mu}. You found the population σ = ${sigma}. Test his hubris!`;
      opts = [
        { text: "z = (x̄ - μ) / (σ/√n)", right: true, dmg: 70, msg: "Z-Strike! Claim shattered with population stats." },
        { text: "t = (x̄ - μ) / (s/√n)", right: false, dmg: 0, msg: "Why use T when you know σ? Chad parries." },
        { text: "z = (p̂ - p) / √(pq/n)", right: false, dmg: 0, msg: "We are testing a mean, not a proportion." }
      ];
      explanation = `Testing a mean with known population standard deviation (σ) requires a Z-test.`;
    } else {
      q = "If the p-value is less than the significance level (alpha), what is the statistical decision?";
      opts = [
        { text: "Reject the Null Hypothesis", right: true, dmg: 75, msg: "Correct! Evidence is significant." },
        { text: "Fail to Reject the Null", right: false, dmg: 0, msg: "Incorrect." },
        { text: "Accept the Alternative as 100% Fact", right: false, dmg: 0, msg: "Too strong. We only reject the null." }
      ];
      explanation = "A small p-value (p < alpha) indicates that the observed data is unlikely under the null hypothesis, so we reject it.";
    }
  } else if (chap === "7.3") {
    element = 'Earth';
    const mu = rand(180, 250);
    const s = rand(15, 40);
    q = `Average Joe is Enraged! He claims his power level is μ = ${mu}. You only have sample stats (s = ${s}). Call his bluff!`;
    opts = [
      { text: "z = (x̄ - μ) / (σ/√n)", right: false, dmg: 0, msg: "No σ = no Z-test. Joe benches you." },
      { text: "z = (p̂ - p) / √(pq/n)", right: false, dmg: 0, msg: "This is for percentages. Wake up." },
      { text: "t = (x̄ - μ) / (s/√n)", right: true, dmg: 80, msg: "T-Cleave! You proved his power level is cap." }
    ];
    explanation = `Testing a mean with unknown population standard deviation (only s) requires a T-test.`;
  } else if (chap === "7.4") {
    element = 'Fire';
    const p = (rand(1, 5) / 100).toFixed(2);
    q = `The Gacha Whale claims the 5-star drop rate is p = ${p}. You sampled 1000 pulls and suspect it's lower. Test the claim!`;
    opts = [
      { text: "t = (x̄ - μ) / (s/√n)", right: false, dmg: 0, msg: "Averages? We're talking drop rates!" },
      { text: "z = (p̂ - p) / √(pq / n)", right: true, dmg: 100, msg: "Prop-Smite! Proportions always use Z-test!" },
      { text: "E = z_c * √((p̂q̂)/n)", right: false, dmg: 0, msg: "That builds an interval. We need a TEST." }
    ];
    explanation = `Hypothesis testing for proportions always uses the Z-test.`;
  } else if (chap === "8.1") {
    element = 'Fire';
    q = `The Chi-Square Cultist is chanting! They present frequencies of observed gacha pulls. Test if they fit the expected distribution!`;
    opts = [
      { text: "χ² = Σ((O - E)² / E)", right: true, dmg: 120, msg: "Chi-Square Blast! Goodness of fit confirmed." },
      { text: "t = (x̄ - μ) / (s/√n)", right: false, dmg: 0, msg: "This is for means, not categorical frequencies." },
      { text: "r = (1/(n-1)) * Σ(z_x * z_y)", right: false, dmg: 0, msg: "That's correlation." }
    ];
    explanation = `Goodness of fit for categorical data uses the Chi-Square (χ²) test.`;
  } else if (chap === "9.1") {
    element = 'Water';
    q = `The Linear Leviathan roars! Find the strength of the linear relationship between its Fear and your Survival Rate.`;
    opts = [
      { text: "χ² = Σ((O - E)² / E)", right: false, dmg: 0, msg: "That's for categories." },
      { text: "r = (1/(n-1)) * Σ(z_x * z_y)", right: true, dmg: 150, msg: "LinReg Beam! Correlation calculated." },
      { text: "z = (p̂ - p) / √(pq/n)", right: false, dmg: 0, msg: "Proportions? No." }
    ];
    explanation = `The correlation coefficient (r) measures the strength of a linear relationship.`;
  } else {
    // Fallback
    element = 'Fire';
    q = "Solve for X.";
    opts = [{text: "X", right: true, dmg: 10, msg: "ok"}, {text: "Y", right: false, dmg: 0, msg: "no"}];
  }

  // Shuffle options
  opts = opts.sort(() => Math.random() - 0.5);

  return { q, opts, explanation, element };
};
