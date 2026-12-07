---
title: "From Fourier Transform to VAE: Fixed Bases, Low-Pass Filtering, and Nonlinear Coarse-Graining"
date: "2026-12-07"
summary: "Drawing on linear VAE theory, nonlinear transform coding, and spectral bias literature to make the connections and boundaries between Fourier transforms and VAEs precise."
tags: ["AI", "Signal Processing", "Physics"]
---

If we summarize the relationship between a **Variational Autoencoder (VAE)** and the **Fourier transform** in one sentence:

> **The Fourier transform is a fixed-basis, linear, deterministic codec; a VAE is a data-driven, nonlinear, probabilistic generalization.** In the linear, stationary, Gaussian limit, a VAE mathematically collapses straight back into the Fourier transform; beyond that limit, it generalizes classical transform coding to curved, non-Gaussian data manifolds.

Putting the two side by side connects signal processing, rate–distortion theory, and deep generative modeling—and is backed by a remarkably coherent body of literature.

## 1. An Exact Degeneration Chain: VAE → pPCA → Fourier Transform

This connection is not merely metaphorical; it follows from three concrete theoretical results:

1. **A linear VAE equals probabilistic PCA (pPCA), with an exact collapse threshold.**
   Lucas et al. (NeurIPS 2019) derived the closed-form solution of a linear Gaussian VAE, showing that maximizing the ELBO recovers **pPCA** and yields an exact **posterior collapse criterion**: the `j`-th principal direction collapses (`q(z_j|x) = p(z_j)`) if and only if its data variance satisfies `λ_j <= σ^2` (the observation noise variance).
2. **The PCA basis of stationary signals is the Fourier basis.**
   By classical Toeplitz / Szegő theory (Gray, 2006), any **translation-invariant (stationary)** signal has a **Toeplitz** covariance matrix (circulant under periodic boundaries). The eigenvectors of every circulant matrix are precisely the **Discrete Fourier Transform (DFT)** basis, and the eigenvalues `λ_j` asymptotically correspond to the **power spectral density `S(ω_j)`** (approximated on finite blocks by DCT in practice).
3. **Local orthogonality persists even in nonlinear VAEs.**
   Rolínek et al. (CVPR 2019) showed that even in deep nonlinear VAEs, the combination of a diagonal Gaussian approximate posterior and KL regularization encourages the columns of the decoder Jacobian to remain locally orthogonal and aligned with **local principal directions**—an adaptive, manifold-local analog of an orthogonal basis.

Together, these results give a crisp physical picture: **in the linear stationary limit, a VAE's encoder is the Fourier transform, its decoder is the inverse Fourier transform, and posterior collapse is literally a frequency-domain low-pass cutoff**, shutting off every mode whose power spectral density falls below the noise floor (`S(ω) <= σ^2`).

## 2. The Unified Framework and True Boundaries: Nonlinear Transform Coding (NTC)

Alemi et al. (ICML 2018) decomposed the average VAE ELBO into a rate–distortion objective:

`E[ELBO] = -D - R - D_KL(q(z) || p(z))`

where `D` is distortion and `R = I_q(X; Z)` is rate. Thus VAEs and classical Fourier/DCT codecs optimize the **same rate–distortion Lagrangian `R + λD`**.

Building on this, Ballé et al. (IEEE J-STSP 2020, *Nonlinear Transform Coding*) placed **DCT/Fourier (linear transform coding)** and **VAEs (nonlinear transform coding, NTC)** inside one theoretical framework, clarifying both where linear transforms cannot be beaten and where VAEs genuinely win:

- **Where Fourier/DCT is already optimal:** For high-dimensional **stationary Gaussian sources**, DFT/DCT (asymptotically KLT) plus reverse water-filling and entropy coding already approaches the Shannon rate–distortion bound `R(D)`. No VAE can beat that asymptotic limit.
- **Where VAEs gain their real advantage:**
  1. **Non-stationarity and non-Gaussianity:** Natural images, audio, and physical fields contain sharp edges, localized structure, and heavy tails where fixed Fourier bases suffer boundary artifacts and spectral leakage; nonlinear encoders adapt directly to the manifold.
  2. **Shaping gain:** An orthogonal Fourier transform is a rigid rotation—it preserves the geometry of the data support. A nonlinear VAE can warp a curved, non-convex distribution into a nearly isotropic Gaussian ball, capturing the geometric benefit of vector quantization.
  3. **Prior gain:** Classical transform coding often assumes independent frequency coefficients, whereas VAEs with hyperpriors or autoregressive context models learn conditional dependencies across latents, directly lowering the rate `R`.
  4. **Perceptual and task distortion:** Distortion `D` no longer has to be MSE; it can be perceptual or task-specific.

## 3. A Dual Low-Pass Effect: Why Are VAE Reconstructions Blurry?

Most natural signals follow a power-law spectrum `1 / f^α` (high energy at low frequencies, tiny energy at high frequencies). The literature reveals that VAE blurriness stems from **two compounding low-pass mechanisms**:

1. **Objective-level rate–distortion cutoff:** Under a KL bit budget, spending bits on low-frequency modes dramatically reduces MSE, whereas low-variance high-frequency modes incur KL cost with negligible MSE gain—triggering posterior collapse (the exact neural counterpart of JPEG's high-frequency quantization).
2. **Optimization-level spectral bias:** Rahaman et al. (ICML 2019) proved via NTK spectral analysis that gradient descent on neural networks has an intrinsic **spectral bias**—eigenvalues decay rapidly with frequency, so low frequencies converge quickly while high frequencies are systematically delayed.

This explains why modern practice often brings Fourier analysis explicitly back into VAEs: Jiang et al. (ICCV 2021) measured the **frequency gap** between real and VAE-reconstructed images in the 2D DFT domain and introduced **Focal Frequency Loss (FFL)** to dynamically upweight hard-to-reconstruct high-frequency components.

## 4. Side-by-Side Comparison

| Dimension | Fourier Transform (FT / DFT / DCT) | Variational Autoencoder (VAE / NTC) |
| :--- | :--- | :--- |
| **Nature of map** | Linear, orthogonal, invertible (rigid rotation) | Nonlinear, generally not exactly invertible (manifold flattening) |
| **Origin of basis** | Fixed a priori (from translation symmetry) | Learned from data (adapts to non-stationary, non-Gaussian manifolds) |
| **Optimal regime** | Asymptotically optimal for stationary Gaussian sources | Nonlinear generalization for non-Gaussian, finite-block, non-stationary data |
| **Map & prior** | Deterministic map; coefficients often treated as independent | Probabilistic map `x -> q(z\|x) -> p(x\|z)` with learned conditional priors |
| **Low-pass mechanism** | Hand-crafted frequency quantization/truncation (e.g., JPEG) | Rate–distortion posterior collapse + neural spectral bias |
| **Generative ability** | Minimal (random frequency sampling mostly yields noise) | Core strength (smooth latent space supports sampling new data) |

## 5. A Deeper Unifying Lens: Coarse-Graining

From the viewpoint of physics and effective theory, both methods perform the same fundamental operation—**isolating effective degrees of freedom**:

- **Fourier transform + low-pass truncation** performs **linear coarse-graining** in momentum/frequency space, much like integrating out fast, high-momentum modes in the renormalization group while keeping slow, long-wavelength modes.
- **A VAE** performs **nonlinear coarse-graining** on the data manifold—compressing high-dimensional microscopic configurations into low-dimensional "macroscopic order parameters" (`z`), and mapping those back to distributions over microstates.

---

### References

- Lucas, J., Tucker, G., Grosse, R., & Norouzi, M. (2019). *Don't Blame the ELBO! A Linear VAE Perspective on Posterior Collapse*. NeurIPS 2019.
- Rolínek, M., Zietlow, D., & Martius, G. (2019). *Variational Autoencoders Pursue PCA Directions (by Accident)*. CVPR 2019.
- Alemi, A. A., Poole, B., Fischer, I., Dillon, J. V., Saurous, R. A., & Murphy, K. (2018). *Fixing a Broken ELBO*. ICML 2018.
- Ballé, J., Chou, P. A., Minnen, D., Singh, S., Johnston, N., Agustsson, E., Hwang, S. J., & Toderici, G. (2020). *Nonlinear Transform Coding*. IEEE Journal of Selected Topics in Signal Processing.
- Rahaman, N., Baratin, A., Arpit, D., Draxler, F., Lin, M., Hamprecht, F., Bengio, Y., & Courville, A. (2019). *On the Spectral Bias of Neural Networks*. ICML 2019.
- Jiang, L., Dai, B., Wu, W., & Loy, C. C. (2021). *Focal Frequency Loss for Image Reconstruction and Synthesis*. ICCV 2021.
- Gray, R. M. (2006). *Toeplitz and Circulant Matrices: A Review*. Foundations and Trends in Communications and Information Theory.
