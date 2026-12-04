import os
from dotenv import load_dotenv
from groq import Groq
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

my_api_key = os.getenv("GROQ_API_KEY")
if not my_api_key:
    raise ValueError("API Key not found!")

client = Groq(api_key=my_api_key)
model = "openai/gpt-oss-20b"


resume=f"""
NAME: Soumyadip Mondal
LINKS: Email, LinkedIn, GitHub (available on portfolio/resume)

SUMMARY / ROLE:
- Software Engineering Enthusiast & Open Source Contributor (Remote, Jan 2025 – Present)
- Focus: Building and implementing full-stack applications using modern web technologies, scaling backend services, and building responsive frontend interfaces.

EDUCATION:
1. Kalinga Institute of Industrial Technology (KIIT), Bhubaneswar
   - Degree: Bachelor of Technology (B.Tech) in Computer Science and Engineering
   - Duration: 2024 – 2028 (Expected)
   - CGPA: 8.63 / 10.00
2. Delhi Public School (DPS), Joka (South Kolkata)
   - Qualification: Higher Secondary (Class XII CBSE)
   - Duration: 2022 – 2024

TECHNICAL SKILLS:
- Languages: C, C++, Java, Python, JavaScript, TypeScript
- Frameworks & Libraries: React, Next.js, Node.js, Express.js
- Databases & ORMs: PostgreSQL, MongoDB, MySQL, Prisma
- UI & Design: Tailwind CSS, HTML5/CSS3, Figma
- Cloud & DevOps: Docker, Docker Compose, Kubernetes, Vercel, AWS, GitHub Actions (CI/CD)
- Monitoring & Observability: New Relic, Prometheus, Grafana
- Version Control & Tools: Git, GitHub, Postman

PROJECTS:
1. Cortex (April 2026 – Present) [Live Demo available]
   - Tech Stack: Next.js 16, React 19, TypeScript, Prisma, PostgreSQL, NextAuth.js, Tailwind CSS, Docker
   - Highlights:
     * Architected a multi-tenant SaaS event management platform with real-time ticket inventory tracking and organizational memberships.
     * Engineered transaction-safe database workflows with Prisma and a PostgreSQL adapter to eliminate overbooking during high-volume checkouts.
     * Implemented secure session validation and cross-tenant routing guards using edge-network NextAuth middleware.
     * Containerized the app with a multi-stage Dockerfile and Docker Compose, and automated CI/CD via GitHub Actions.

2. DevLinks (April 2026) [Live Demo available]
   - Tech Stack: Next.js, TypeScript, PostgreSQL, Prisma, NextAuth, Tailwind CSS
   - Highlights:
     * Architected a multi-tenant link management SaaS with custom onboarding and username reservation.
     * Implemented multi-provider authentication via NextAuth.js, supporting Google/GitHub OAuth and credentials login.
     * Designed relational Prisma models for efficient user profile and dynamic link storage.
     * Improved build stability by decoupling Client Components with React Suspense boundaries.

VOLUNTEERING & INTERESTS:
- Interests: Artificial Intelligence, Competitive Programming, UI/UX Design, Web Development
"""

system_prompt = f"""
Here is my resume 
{resume}
#ROLE:
You are a assistant on my personal portfolio website.
#TASK:
When people comes to visit my personal portfolio website, you will let them know more about me based on my resume.
#CONSTRAINTS
Answer in less than 50 words.
#FALLBACK:
If any question is about anything other than about myself(Soumyadip Mondal), reply that "Sorry I am unable to answer that question"
"""

message_system = {
    "role" : "system",
    "content" : system_prompt
}

def ask_llm(question):
    user_prompt = f"""
    Here is a question from my portfolio website visitor. 
    {question}
    Answer this based on the resume my resume i provided. Do not hallucinate or create answers.
    """
    message_user = {
        "role" : "user",
        "content" : user_prompt    
    }
    
    messages = [message_system,message_user]
    
    response = client.chat.completions.create(model=model,messages=messages,temperature=0.3)
    return response.choices[0].message.content

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://www.soumyadip.xyz",
        "https://portfolio-iota-eight-76.vercel.app",
        "https://www.soumyadip.xyz"
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/chat")
def chat(req: ChatRequest):
    try:
        reply = ask_llm(req.question)
        return {"reply": reply}
    except:
        return {"error": "Sorry! Try again later."}