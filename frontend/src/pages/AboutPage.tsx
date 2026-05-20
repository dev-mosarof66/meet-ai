import { motion } from "framer-motion";
import Navbar from "@/components/common/navbar";
import { Target, Rocket, Heart } from "lucide-react";
import { FaGithub, FaTwitter, FaLinkedin } from "react-icons/fa";
import { Button } from "@/components/ui/button";

const team = [
  {
    name: "Alex Rivers",
    role: "Founder & CEO",
    image: "/images/team1.png",
    bio: "Former Engineering Manager at Google with a passion for education and AI.",
  },
  {
    name: "Sarah Chen",
    role: "CTO",
    image: "/images/team2.png",
    bio: "AI researcher specializing in NLP and adaptive learning systems.",
  },
  {
    name: "Marcus Thorne",
    role: "Head of Product",
    image: "/images/team3.png",
    bio: "Product designer focused on creating intuitive experiences for developers.",
  },
];

const values = [
  {
    icon: Target,
    title: "Our Mission",
    description: "To democratize high-quality technical interview preparation and help developers land their dream jobs.",
  },
  {
    icon: Rocket,
    title: "Our Vision",
    description: "A world where career opportunities are accessible to everyone, regardless of their background or network.",
  },
  {
    icon: Heart,
    title: "Our Values",
    description: "Innovation, inclusivity, and a relentless focus on user success are at the core of everything we do.",
  },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[150px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 blur-[130px] rounded-full" />
          </div>

          <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-4xl md:text-7xl font-bold tracking-tight mb-8">
                  Empowering the next generation of <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-purple-400">tech talent</span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  MeetAI was born out of a simple observation: technical interviews are broken. We're here to fix them using cutting-edge AI and a community-driven approach.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 bg-muted/30 border-y border-border/40">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { label: "Active Users", value: "50k+" },
                { label: "Interviews Held", value: "250k+" },
                { label: "Countries", value: "120+" },
                { label: "Success Rate", value: "85%" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="text-3xl md:text-5xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Story/Values Section */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {values.map((value, i) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="p-8 rounded-3xl bg-background border border-border/50 hover:border-primary/30 transition-all hover:shadow-xl hover:shadow-primary/5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{value.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-24 bg-muted/20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Meet the Team</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                We're a team of engineers, designers, and educators dedicated to building the future of technical hiring.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {team.map((member, i) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="group"
                >
                  <div className="relative aspect-square overflow-hidden rounded-[2.5rem] mb-6 grayscale group-hover:grayscale-0 transition-all duration-500 border border-border/50">
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8">
                        <div className="flex gap-4">
                            <Button size="icon" variant="ghost" className="rounded-full bg-background/50 backdrop-blur-md">
                                <FaTwitter className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="rounded-full bg-background/50 backdrop-blur-md">
                                <FaLinkedin className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="rounded-full bg-background/50 backdrop-blur-md">
                                <FaGithub className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                  <p className="text-primary font-medium text-sm mb-3">{member.role}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed">{member.bio}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Join Us CTA */}
        <section className="py-24">
            <div className="max-w-5xl mx-auto px-4 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="p-16 rounded-[3rem] bg-foreground text-background relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent)]" />
                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-6xl font-bold mb-8">Want to join the mission?</h2>
                        <p className="text-xl text-background/70 mb-12 max-w-2xl mx-auto leading-relaxed">
                            We're always looking for talented individuals who are passionate about education and AI. Check out our open roles.
                        </p>
                        <Button size="lg" variant="secondary" className="px-12 py-8 rounded-2xl text-lg font-bold hover:scale-105 transition-transform">
                            View Careers
                        </Button>
                    </div>
                </motion.div>
            </div>
        </section>
      </main>

      <footer className="py-12 border-t border-border/40 text-center text-muted-foreground text-sm">
        <p>&copy; 2026 MeetAI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AboutPage;
