import { motion } from "framer-motion";
import { Bot, Code2, Users, LineChart, Sparkles } from "lucide-react";

const features = [
  {
    title: "Mock Interviews",
    description:
      "Practice with our advanced AI that dynamically adjusts difficulty based on your performance, providing real-time feedback on your code and communication.",
    icon: <Bot className="h-6 w-6 text-primary" />,
    delay: 0.1,
  },
  {
    title: "Elite Peer Matching",
    description:
      "Get matched with developers from top-tier tech companies. Take turns interviewing and being interviewed to build confidence and network.",
    icon: <Users className="h-6 w-6 text-highlight" />,
    delay: 0.2,
  },
  {
    title: "Collaborative IDE",
    description:
      "Write code in a fully synchronized, multi-language environment built for technical interviews. Features syntax highlighting and live execution.",
    icon: <Code2 className="h-6 w-6 text-green-500" />,
    delay: 0.3,
  },
  {
    title: "Performance Analytics",
    description:
      "Track your progress over time with detailed metrics on time-to-solve, space/time complexity optimization, and behavioral communication.",
    icon: <LineChart className="h-6 w-6 text-yellow-500" />,
    delay: 0.4,
  },
];

export const FeaturesSection = () => {
  return (
    <section className="relative py-24 bg-background overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-border to-transparent" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50 text-muted-foreground w-fit text-sm font-semibold mb-6">
            <Sparkles className="h-4 w-4" />
            <span>Everything you need</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6">
            The ultimate toolkit for <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-highlight">
              technical mastery.
            </span>
          </h2>
          <p className="text-lg text-muted-foreground">
            We've combined real-time collaboration with state-of-the-art AI to
            create the most realistic interview environment possible.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: feature.delay }}
              className="flex flex-col gap-4 p-6 rounded-2xl bg-muted/20 border border-border/50 hover:bg-muted/40 transition-colors backdrop-blur-sm"
            >
              <div className="h-12 w-12 rounded-xl bg-background border border-border/50 flex items-center justify-center shadow-sm">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
