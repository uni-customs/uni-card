# Pink Uni Bank Card

This is a small Vercel image endpoint that creates a pink/black bank card PNG.
It does not replace YAGPDB: YAGPDB continues to manage points, inventory,
expiring rewards, and the reward buttons. The endpoint only renders the image.

## Deploy

1. Create a free account at https://vercel.com/ if needed.
2. Install Node.js and Vercel CLI, or import this folder into a GitHub repository
   and import that repository in Vercel.
3. Deploy the project.
4. Your image endpoint will be:
   `https://YOUR-PROJECT.vercel.app/api/bank`

## Query parameters

`username`, `avatar`, `points`, `total`, `custom`, `cohost`, `spin1` ... `spin5`

Example:
`https://YOUR-PROJECT.vercel.app/api/bank?username=Member&points=20&total=3&custom=1&cohost=0&spin1=2`

The avatar parameter accepts Discord CDN image URLs only.

## YAGPDB integration

After deployment, replace `YOUR-PROJECT.vercel.app` with your actual Vercel
domain in your YAGPDB command. Use the command's already-calculated variables:
`$bal`, `$total`, `$c`, `$h`, `$s1` ... `$s5`, and `.User.Username`,
`.User.AvatarURL "256"`.

The image URL must be URL-encoded by the template before it is placed in the
embed's image URL. Keep the existing reward button components and expiration
tracker in the embed below the card.
