---
title: "From Fourier Transform to VAE: Fixed Bases, Low-Pass Filtering, and Nonlinear Coarse-Graining"
date: "2026-12-07"
summary: "Viewing the Fourier transform as a fixed-basis linear codec reveals the VAE as its data-driven, nonlinear, probabilistic generalization—one that mathematically reduces back to Fourier modes in the linear stationary limit."
tags: ["AI", "Signal Processing", "Physics"]
---

If we summarize the relationship between a **Variational Autoencoder (VAE)** and the **Fourier transform** in one sentence:

> **The Fourier transform is a fixed-basis, linear, deterministic codec; a VAE is a data-driven, nonlinear, probabilistic generalization.** Under the right limiting assumptions, a VAE mathematically collapses straight back into the Fourier transform.

Looking at both through a unified lens connects signal processing, information theory, and deep generative modeling—and explains several classic behaviors of VAEs almost effortlessly.

## 1. An Exact Degeneration Chain: VAE → pPCA → Fourier Transform

This connection is not merely metaphorical; it follows directly from two classical results:

1. **A linear VAE is equivalent to probabilistic PCA (pPCA).**
   When both encoder and decoder are restricted to linear maps with a Gaussian likelihood (MSE loss), the global optimum of the ELBO recovers **pPCA** (Lucas et al., 2019). Up to rotation, the latent dimensions align with the principal components of the data.
2. **The PCA basis of stationary signals is the Fourier basis.**
   For signals with **translation invariance (stationarity)**—such as 1D stationary time series or the second-order statistics of natural images—the covariance matrix is **Toeplitz** (and circulant under periodic boundary conditions). The eigenvectors of every circulant matrix are precisely the **Discrete Fourier Transform (DFT)** basis; more generally, by Szegő's theorem, Toeplitz eigenvectors converge asymptotically to Fourier modes (often approximated in practice by DCT).

In short, train a linear VAE on stationary signals and its encoder becomes the **Fourier transform**, its decoder becomes the **inverse Fourier transform**, and its latent axes represent **frequency modes**.

## 2. Information Theory & Frequency: Why Are VAE Reconstructions Blurry?

Here lies the most famous practical overlap between the two: **a VAE naturally behaves as an adaptive low-pass filter.**

The VAE objective (ELBO) is a **rate–distortion trade-off**:

- The **reconstruction term** `E[log p(x|z)]` measures distortion (MSE);
- The **KL divergence** `D_KL(q(z|x) || p(z))` measures rate (the bit budget spent on the latent code).

Most natural signals—images, audio, physical fields—follow a power-law spectrum `1 / f^α`: **low frequencies carry most of the energy, while high frequencies carry very little**. Under a KL bit budget:

- Spending bits on **low-frequency modes** yields a huge reduction in MSE;
- Encoding **high-frequency details** costs substantial KL penalty for only a tiny gain in MSE. As a result, optimization lets high-frequency latent dimensions undergo **posterior collapse**, discarding fine details and predicting conditional means instead.

Conceptually, this is the same principle behind Fourier/DCT-based **JPEG compression** (keeping low-frequency coefficients and quantizing away high frequencies)—except JPEG truncates frequencies by hand, whereas a VAE learns a soft-threshold low-pass filter on a nonlinear manifold.

## 3. Side-by-Side Comparison

| Dimension | Fourier Transform (FT / DFT) | Variational Autoencoder (VAE) |
| :--- | :--- | :--- |
| **Nature of map** | Linear, orthogonal, invertible | Nonlinear, generally not exactly invertible |
| **Origin of basis** | Fixed a priori (sinusoids from translation symmetry) | Learned from data (adapted to the data manifold) |
| **Representation** | Deterministic point-to-point map | Probabilistic map `x -> q(z\|x) -> p(x\|z)` |
| **Disentanglement** | Orthogonal modes (diagonalizes shift-invariant operators) | Statistical independence (encouraged by isotropic Gaussian prior) |
| **Generative ability** | Minimal (random frequency sampling mostly yields noise) | Core strength (smooth latent space supports sampling new data) |

## 4. A Deeper Unifying Lens: Coarse-Graining

From the perspective of physics and effective theory, both methods perform the same fundamental operation—**isolating effective degrees of freedom**:

- **Fourier transform + low-pass truncation** performs **linear coarse-graining** in momentum/frequency space, much like integrating out fast, high-momentum modes in the renormalization group while keeping slow, long-wavelength modes.
- **A VAE** performs **nonlinear coarse-graining** on the data manifold—compressing high-dimensional microscopic configurations into low-dimensional "macroscopic order parameters" (`z`), and mapping those back to distributions over microstates.

In practice, the two are often combined directly: adding a **spectral loss** in the Fourier domain helps counteract VAE blurriness, and tasks such as MRI reconstruction, audio synthesis, and PDE modeling frequently operate on Fourier (*k*-space) representations inside a VAE.
