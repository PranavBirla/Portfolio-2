# PRANAV BIRLA
## Personal Portfolio — Product Requirements Document

**Document Version:** 1.0  
**Product Type:** Interactive Personal Portfolio Website  
**Product Owner:** Pranav Birla  
**Professional Identity:** Product Engineer & Creative Developer  
**Organization:** The Last Commit  
**Development Environment:** Google Antigravity IDE  
**Framework:** React + Vite  
**Deployment:** Vercel  
**Design Direction:** Editorial, Experimental, Cinematic and Minimalist

---

# 1. PRODUCT OVERVIEW

## 1.1 Product Vision

Create a distinctive, immersive and highly optimized personal portfolio that communicates the identity of Pranav Birla as a Product Engineer and Creative Developer.

The website must go beyond conventional developer portfolios.

It should combine:
- Cinematic visual storytelling.
- Experimental editorial design.
- Sophisticated typography.
- Interactive 3D experiences.
- Product-focused project presentations.
- Personal and professional storytelling.
- High-performance engineering.

The portfolio should communicate that its owner is not simply someone who writes code, but someone who understands business problems, identifies opportunities, develops solutions and builds products.

The website should establish a memorable personal identity while maintaining the usability, accessibility and technical reliability expected from a professional portfolio.

## 1.2 Core Philosophy

**Show, Don't Tell.**

Instead of making exaggerated claims about engineering capabilities, the website should demonstrate them through actual products, interactive experiences and thoughtful presentation.

The visual experience should attract attention, while the actual work should establish credibility.

## 1.3 Primary Objectives

1. Establish a recognizable personal brand.
2. Demonstrate real product development capabilities.
3. Showcase professional experience and leadership.
4. Communicate technical capabilities without unnecessary skill inflation.
5. Introduce The Last Commit as an organization founded by Pranav.
6. Demonstrate creativity beyond conventional software engineering.
7. Provide recruiters and founders with easy access to relevant information.
8. Deliver an exceptional experience across desktop, tablet and mobile devices.

## 1.4 Target Audience

Primary:
- Technical recruiters.
- Hiring managers.
- Startup founders.

Secondary:
- Developers.
- Product builders.
- Technical communities.
- Potential collaborators.

The portfolio will also be submitted to the idk? City Portfolio Week Challenge.

---

# 2. BRAND IDENTITY

## 2.1 Personal Positioning

Primary designation:

**PRODUCT ENGINEER & CREATIVE DEVELOPER**

The brand must communicate three characteristics:

- Engineering competence.
- Product-oriented thinking.
- Creative problem-solving.

The owner should be presented as an emerging entrepreneur and product builder who understands business principles alongside technical implementation.

## 2.2 Visual Identity

The website must follow a warm editorial design language.

Avoid:
- Generic black-background developer portfolio aesthetics.
- Excessive neon colors.
- Glowing interfaces.
- Unnecessary glassmorphism.
- Generic AI-generated visual patterns.
- Excessive floating elements.
- Unnecessary decorative animations.

## 2.3 Color System

| Token | Value | Purpose |
|---|---|---|
| Background Primary | #F7F7F2 | Main canvas |
| Background Secondary | #EDEDE7 | Section separation |
| Text Primary | #191B16 | Main typography |
| Navy Primary | #17365D | Primary accent |
| TLC Orange | #F36631 | Brand accent |
| Text Muted | #777B83 | Secondary text |
| White | #FFFFFF | Cards and contrast |

Warm white must dominate the overall experience.

Navy should appear in selected visual compositions and dedicated sections.

Orange should be used strategically for:
- Active states.
- Important indicators.
- Buttons.
- Progress indicators.
- Selected visual accents.

Orange must not become the dominant background color.

## 2.4 Typography

Primary fonts:

- Manrope: Headings and display typography.
- DM Sans: Body text and interface elements.

A centralized typography configuration must allow future font replacement without requiring changes across individual components.

Fonts should be loaded efficiently using local or optimized font assets.

---

# 3. INFORMATION ARCHITECTURE

The portfolio consists of six primary sections.

01. Cinematic Hero  
02. Projects / Products  
03. Experience & The Last Commit  
04. Technical Arsenal  
05. Beyond Engineering  
06. Contact

Navigation must provide direct access to all six sections.

The website should use a single-page scrolling experience with optional project-detail overlays.

---

# 4. SECTION 01 — CINEMATIC HERO

## 4.1 Objective

Create a memorable opening experience introducing Pranav Birla.

This section should establish the visual identity immediately.

## 4.2 Main Composition

The hero must contain:

- Large transparent portrait cutout.
- Oversized background typography.
- Minimal introductory label.
- Personal identity.
- Professional designation.
- Navigation.
- Subtle visual indicators.

The supplied portrait must be used as the primary visual asset.

## 4.3 Portrait Treatment

The original photograph should undergo:

1. Background removal.
2. Hair-edge refinement.
3. Transparent image export.
4. Image optimization.
5. Responsive image generation.

The subject's natural appearance must be preserved.

Preferred formats:
- AVIF.
- WebP fallback.

## 4.4 Typography Composition

Primary text:

PRANAV BIRLA

Secondary identity:

PRODUCT ENGINEER

CREATIVE DEVELOPER

The text should be oversized and integrated into the photograph's composition.

## 4.5 Scroll Animation

Use GSAP and ScrollTrigger.

Animation sequence:

**Stage 1 — Introduction**
- Portrait is visible.
- Typography is partially concealed.
- Minimal introductory information appears.

**Stage 2 — Identity Reveal**
- Background typography emerges from behind the portrait.
- Name becomes prominent.
- Professional designation appears.

**Stage 3 — Depth**
- Portrait scales subtly.
- Typography shifts.
- Layered movement creates depth.

**Stage 4 — Transition**
- Hero composition moves towards the next section.
- Transition must not create an abrupt visual jump.

The text must genuinely appear behind the portrait using correct layering and masking techniques.

## 4.6 Mouse Parallax

Implement subtle mouse-based parallax.

Different layers should respond with different movement amplitudes.

Requirements:
- Movement must remain restrained.
- Use transform-based animation.
- Disable or significantly reduce on touch devices.
- Respect reduced-motion preferences.

## 4.7 Restrictions

Do not introduce:
- Automatic audio.
- Heavy particle systems.
- Continuous unnecessary rendering.
- Excessive scroll pinning.

---

# 5. SECTION 02 — PROJECTS TO PRODUCTS

## 5.1 Objective

Showcase six substantial projects using an interactive 3D cylinder.

The section must communicate product-building capabilities rather than merely presenting college assignments.

## 5.2 Heading Animation

Initial heading:

PRO + JECTS

The suffix JECTS must rotate out using a controlled 3D flip animation.

DUCTS then rotates into position.

Final heading:

PRODUCTS

The animation should execute once when the section enters the appropriate scroll position.

It should not repeatedly trigger during normal scrolling.

## 5.3 3D Cylinder

The cylinder must contain six project faces.

Each face represents one project.

Primary interaction:
- Scroll-controlled rotation.
- Mouse dragging.
- Previous and next navigation controls.

Arrow navigation must rotate quickly towards the next project and stop at the next valid project position.

It must not rotate continuously through unnecessary intermediate states.

## 5.4 Active Project Synchronization

Whenever a project becomes the front-facing item:

- Its name must update.
- Its description must update.
- Its project category must update.
- Its CTA must update.
- Its active navigation state must update.

All information must remain synchronized with the cylinder's actual active index.

## 5.5 Project Detail Overlay

Clicking a cylinder face or the View Product button must open a detailed project overlay.

The overlay must contain:

1. Project name.
2. Project category.
3. Development status.
4. Project description.
5. Problem statement.
6. Solution.
7. Important features.
8. Technologies used.
9. Project screenshots or demonstration.
10. Available external links.

The overlay should have:
- Smooth entrance and exit.
- Close button.
- Escape-key support.
- Background scroll locking.
- Proper focus management.
- Responsive layout.

On mobile, it should behave like a full-screen project presentation.

## 5.6 Project Data

All project information must be centralized in a data configuration file.

### Project 01 — TLC Vault

Status: Live.

Description:
A platform that helps students and developers store and access practiced code without repeatedly logging into external accounts on shared computers.

Links:
- Live: vault.thelastcommit.xyz
- Backend GitHub: PranavBirla/TLC-Vault-Backend
- Frontend GitHub: meetpatel1076/TLC-VAULT

### Project 02 — GridSift

Status: Live.

Description:
A Chrome extension for exporting detected web tables into Google Sheets or CSV.

Link:
Chrome Web Store listing supplied by the owner.

### Project 03 — ReSee

Status: Under Development.

Description:
A content-saving browser experience designed to help users organize and revisit saved online content.

The interface must clearly display its development status.

### Project 04 — Apoint

Status: Live.

Description:
An appointment-booking product connecting users and professionals.

Link:
apoint.in

### Project 05 — AI Agents

Status: Development / Demonstrations.

Products:
- AEGIS — Personal Minecraft bodyguard and autonomous agent.
- THEO — Minecraft building agent.

A demonstration video should be presented.

### Project 06 — TLC Bot

Status: Live.

Description:
A custom Discord community bot developed under The Last Commit.

Link:
thelastcommitbot-version1.onrender.com

Important:
All project descriptions should be editable through centralized data configuration.

Do not invent product metrics, customer counts or achievements.

---

# 6. SECTION 03 — EXPERIENCE & THE LAST COMMIT

## 6.1 Objective

Demonstrate professional experience, organizational leadership and product development experience.

The section should have two distinct visual compositions.

## 6.2 Professional Experience

Present a clean editorial timeline.

Experience entries:

**Wedeption**
Role: Frontend Developer  
Duration: 3 months.

**SaralOne**
Role: Backend Developer  
Duration: 6 months.

Exact employment dates must be obtained from the owner before publication.

Each entry should support:
- Organization name.
- Role.
- Duration.
- Responsibilities.
- Work description.

Do not fabricate achievements or numerical impact.

## 6.3 The Last Commit

This subsection must have a distinct visual identity.

It should feel like an independent organization rather than another experience card.

Brand:
THE LAST COMMIT

Role:
Founder & Lead Developer.

### Mission

Help people build products that create real-world impact rather than relying on assumptions.

The organization aims to encourage meaningful product development, responsible engineering and practical solutions.

### Background

The organization was established from the belief that the AI era should not encourage careless, insecure or assumption-driven development.

Instead, builders should use technology to develop solutions that genuinely improve the world.

### Current Structure

- Product-building organization.
- Developer community.
- Small core team.
- Fewer than ten active members, according to current owner-provided information.

### Products

- TLC Vault.
- TLC Bot.
- Apoint.
- GridSift.
- ReSee.
- AEGIS.

THEO may also be presented as part of the agent development initiative.

## 6.4 Visual Treatment

Use a dark navy composition with TLC orange accents.

Include:
- Organization identity.
- Mission statement.
- Product references.
- Founder designation.

The transition into and out of this subsection should feel deliberate.

---

# 7. SECTION 04 — TECHNICAL ARSENAL

## 7.1 Objective

Demonstrate actual engineering capabilities through categorized technologies.

Avoid arbitrary proficiency ratings.

## 7.2 Engineering Disciplines

### Frontend Engineering
- React.
- JavaScript.
- HTML.
- CSS.
- Tailwind CSS.

### Backend Engineering
- Node.js.
- Express.js.
- REST APIs.

### Database & Authentication
- MongoDB.
- Mongoose.
- JWT.
- bcrypt.

### Creative Development
- GSAP.
- Three.js.
- React Three Fiber.

### Programming & Development
- Python.
- FastAPI.

### Tools & Workflow
- Git.
- GitHub.
- Vite.
- VS Code.
- Postman.
- PostHog.

### AI-Assisted Development
- OpenAI Codex.
- Google Antigravity.
- Prompt Engineering.
- AI-Assisted Development.

## 7.3 Visual Direction

Use an editorial layout combined with interactive discipline groups.

Each discipline should have:
- Clear heading.
- Associated technologies.
- Minimal visual indicators.
- Optional expandable presentation.

Avoid unnecessary network visualizations and heavy 3D representations.

---

# 8. SECTION 05 — BEYOND ENGINEERING

## 8.1 Objective

Introduce the individual behind the products.

The section must demonstrate creativity, curiosity and interests outside software engineering.

## 8.2 Personal Statement

"I've always been fascinated by the process of turning an idea into something tangible. Whether it's developing a product, composing music or exploring a new business opportunity, I enjoy creating things that didn't exist before."

## 8.3 Interests

- Pianist.
- Music Producer.
- Content Creator.
- Entrepreneur.
- Product Development Enthusiast.
- Gamer.

## 8.4 Expandable Content Architecture

This section must support future expansion.

The owner should be able to add:
- Photographs.
- Music.
- Videos.
- Creative projects.
- Personal stories.
- Additional interests.

without restructuring the entire section.

Use centralized data-driven components.

## 8.5 Visual Direction

Use editorial typography and visual storytelling.

Avoid a conventional grid of hobby cards.

The section should feel personal, expressive and visually distinct.

---

# 9. SECTION 06 — CONTACT

## 9.1 Objective

Provide a direct and accessible communication channel.

## 9.2 Headline

"HAVE SOMETHING INTERESTING IN MIND?"

## 9.3 Contact Details

Email:
pranavbirla06@gmail.com

GitHub:
github.com/PranavBirla

LinkedIn:
linkedin.com/in/pranav-birla

Instagram:
instagram.com/pranav.works/

Twitter/X:
Reserved for future configuration.

## 9.4 Contact Form

Retain Formspree integration.

Fields:
- Name.
- Email.
- Message.

Requirements:
- Input validation.
- Loading state.
- Success state.
- Error state.
- Spam protection where supported.
- Accessible form labels.

Do not expose private integration credentials in source code.

## 9.5 Additional Features

- Social links.
- Email CTA.
- Copyright information.
- Subtle footer animation.
- Optional resume CTA, disabled until a resume is supplied.

---

# 10. GLOBAL INTERACTION SYSTEM

## 10.1 Navigation

Implement a minimal floating navigation system.

Navigation items:
- Work.
- Experience.
- Skills.
- About.
- Contact.

The navigation should:
- Remain accessible.
- Adapt to scrolling.
- Highlight the active section.
- Provide smooth anchor navigation.

## 10.2 Custom Cursor

Implement a desktop-only custom cursor.

Required states:
- Default.
- Interactive hover.
- Project hover.
- Button hover.

### Cursor Dissolve Interaction

When hovering over buttons:

1. Cursor approaches the button.
2. Cursor begins a smooth dissolve/scale transition.
3. The native visual interaction remains clear.
4. When leaving the button, the custom cursor reappears smoothly.

The effect must not interfere with clicking or pointer events.

Disable the custom cursor on touch devices.

## 10.3 Scroll Progress

Implement a subtle top-edge scroll progress indicator.

Use TLC orange.

It must remain visually understated.

## 10.4 Easter Egg — Interactive Piano

Implement an interactive piano using the Web Audio API.

Requirements:
- Play individual notes.
- Support mouse interaction.
- Support touch interaction.
- Provide multiple octaves if performance permits.
- Avoid automatic playback.
- No mandatory external audio dependency.
- Respect browser audio activation restrictions.

The piano should be discoverable but should not interrupt the main portfolio experience.

---

# 11. TECHNICAL REQUIREMENTS

## 11.1 Technology Stack

Primary:
- React.
- Vite.
- JavaScript or TypeScript, with TypeScript preferred for maintainability.
- CSS / Tailwind CSS.

Animation:
- GSAP.
- ScrollTrigger.

3D:
- CSS 3D transforms as the primary cylinder implementation.
- Three.js only where justified.

Additional:
- Web Audio API.
- Formspree.
- Vercel.

## 11.2 Architectural Principles

The application must follow:

- Component-based architecture.
- Separation of presentation and data.
- Centralized configuration.
- Reusable UI components.
- Reusable animation utilities.
- Clear asset management.
- Predictable state management.

Avoid unnecessary global state.

## 11.3 Configuration System

Create centralized configuration for:

- Personal information.
- Theme.
- Typography.
- Navigation.
- Projects.
- Experience.
- Skills.
- Interests.
- Social links.
- Contact settings.

The owner must be able to update content without editing multiple unrelated components.

## 11.4 Animation Lifecycle

All GSAP animations must:
- Be scoped correctly.
- Be cleaned up when components unmount.
- Avoid duplicate ScrollTrigger instances.
- Avoid conflicting transforms.
- Handle responsive layout changes.
- Support reduced-motion preferences.

---

# 12. RESPONSIVE REQUIREMENTS

Responsive design is a core requirement, not a later enhancement.

The website must be designed for:

| Device | Reference width |
|---|---:|
| Large desktop | 1440px+ |
| Laptop | 1280–1366px |
| Tablet | 768–1024px |
| Mobile | 360–430px |

## 12.1 Desktop

Full cinematic experience.

Enable:
- Full portrait composition.
- Mouse parallax.
- Custom cursor.
- Full cylinder experience.
- Expanded animations.

## 12.2 Tablet

Preserve the visual identity while reducing:
- Animation complexity.
- Parallax movement.
- 3D visual depth where necessary.

## 12.3 Mobile

The mobile experience must be deliberately designed.

Requirements:
- Optimized portrait composition.
- Simplified hero transitions.
- Lightweight project carousel.
- Touch-friendly controls.
- Full-screen project detail presentation.
- No custom cursor.
- Reduced parallax.
- Reduced decorative effects.
- No unnecessary WebGL rendering.

The mobile experience must not look like a compressed desktop layout.

---

# 13. PERFORMANCE REQUIREMENTS

## 13.1 Performance Philosophy

Visual sophistication must not compromise usability.

Prioritize perceived performance, responsive interaction and efficient rendering.

## 13.2 Optimization Strategy

Images:
- AVIF/WebP.
- Responsive image sources.
- Correct image dimensions.
- Lazy loading below the fold.

JavaScript:
- Dynamic imports.
- Component-level code splitting.
- Avoid unnecessary dependencies.

Animations:
- Prefer transform and opacity.
- Avoid layout-triggering animations.
- Avoid excessive simultaneous animations.
- Pause or simplify off-screen effects.

3D:
- No unnecessary continuous rendering.
- Prefer CSS 3D for the cylinder.
- Load WebGL only when required.
- Provide non-WebGL alternatives.

Mobile:
- Reduced visual complexity.
- Smaller assets.
- Simplified animation timelines.
- Avoid expensive filters and effects.

## 13.3 Performance Targets

| Metric | Target |
|---|---|
| Lighthouse Performance Desktop | 90+ |
| Lighthouse Performance Mobile | 85+ |
| LCP | < 2.5 seconds |
| CLS | < 0.1 |
| INP | < 200 ms |
| Mobile scrolling | Target 60 FPS |
| Initial loading | Minimize JavaScript and image payload |

Targets must be measured under documented test conditions.

## 13.4 Accessibility

Implement:
- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Accessible modal behavior.
- Appropriate color contrast.
- Reduced-motion support.
- Descriptive image alternatives.
- Accessible form labels.

---

# 14. CONTENT AND ASSET MANAGEMENT

All replaceable assets must be stored in an organized directory structure.

Suggested asset categories:

- Portrait.
- Project thumbnails.
- Project screenshots.
- Demonstration videos.
- Organization branding.
- Icons.
- Decorative graphics.
- Fonts.

All project information must be stored centrally.

Missing assets must have intentional placeholders rather than broken images.

---

# 15. NON-FUNCTIONAL REQUIREMENTS

The application must:

1. Load reliably on modern browsers.
2. Work without requiring authentication.
3. Support mobile touch interactions.
4. Avoid horizontal overflow.
5. Handle missing optional project links.
6. Provide meaningful loading and error states.
7. Preserve functionality when animation is disabled.
8. Support future projects without architectural changes.
9. Maintain a consistent design system.
10. Remain deployable through Vercel.

---

# 16. OUT OF SCOPE

The following are not part of the initial release:

- Backend account system.
- User registration.
- CMS integration.
- Admin dashboard.
- Blog platform.
- Automatic music playback.
- Complex AI integrations.
- Real-time visitor analytics dashboard.
- Theme switching.

These may be considered in future versions.

---

# 17. ACCEPTANCE CRITERIA

The project will only be considered complete when:

### Visual
- All six sections are implemented.
- The visual identity is consistent.
- The portrait composition works correctly.
- The Projects → Products animation works.
- The cylinder presents all six projects.
- Project details are accessible.

### Functional
- Navigation works.
- Project links work.
- Project modal works.
- Contact form works.
- Custom cursor behaves correctly.
- Piano interaction works.
- Social links work.

### Responsive
- No horizontal overflow.
- All interactions are touch-compatible.
- Mobile layouts are intentionally designed.
- No essential information is hidden on mobile.

### Performance
- Lighthouse targets are measured.
- Images are optimized.
- Unnecessary rendering is eliminated.
- No major console errors.
- Animation cleanup is verified.

### Accessibility
- Keyboard navigation works.
- Reduced-motion behavior works.
- Forms are accessible.
- Modal interactions are accessible.

---

# 18. DEVELOPMENT GOVERNANCE

The development process must follow a strict approval-based workflow.

The AI IDE must never interpret the PRD as permission to immediately start implementation.

The PRD is a product specification, not an implementation authorization.

Development begins only after:
1. The specification has been analyzed.
2. Technical architecture has been proposed.
3. Component structure has been proposed.
4. Animation strategy has been documented.
5. Performance risks have been identified.
6. Development phases have been established.
7. The owner explicitly approves the implementation plan.

Any unresolved requirement must be raised before implementation.

The AI IDE must not silently invent major design or product decisions.