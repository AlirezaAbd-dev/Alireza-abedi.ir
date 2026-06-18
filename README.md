Run locally:
npx serve .
Then open http://localhost:3000. Or just open index.html directly in a browser.
Deploy on Hamravesh:
Hamravesh supports Docker. Create a simple Dockerfile:
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
Then on Hamravesh:

1. Push your code to a Git repository
2. Create a new service → select Docker
3. Connect your repo
4. Set the Dockerfile path to Dockerfile
5. Deploy
   Alternatively, Hamravesh also has a Static Site option — just point it at your repo and set the publish directory to / (root). That's the simplest approach for a plain HTML site like this.
