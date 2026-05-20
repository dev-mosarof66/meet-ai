import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote: "The collaborative IDE feels exactly like a real remote interview. Practicing with peers here helped me land my L4 role at Google.",
    author: "Sarah J.",
    role: "Software Engineer @ Google",
    rating: 5,
  },
  {
    quote: "The AI interviewer's feedback on my system design communication was a game-changer. It caught flaws I didn't even know I had.",
    author: "Michael T.",
    role: "Senior Backend Dev",
    rating: 5,
  },
  {
    quote: "Finally, a platform that goes beyond LeetCode. Real human interaction combined with strict coding environments.",
    author: "Elena R.",
    role: "Frontend Engineer @ Meta",
    rating: 5,
  },
];

export const TestimonialsSection = () => {
  return (
    <section className="relative py-24 bg-background overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">
            Trusted by engineers at <br /> top companies.
          </h2>
          <p className="text-lg text-muted-foreground">
            Don't just take our word for it. Here's what our community has to say about their interview success.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex flex-col justify-between p-8 rounded-2xl bg-muted/30 border border-border/50"
            >
              <div>
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-lg leading-relaxed mb-6 font-medium">
                  "{testimonial.quote}"
                </p>
              </div>
              <div>
                <p className="font-bold">{testimonial.author}</p>
                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
