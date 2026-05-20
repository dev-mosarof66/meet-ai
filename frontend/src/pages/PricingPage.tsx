import { motion } from "framer-motion";
import { Check, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/common/navbar";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for students and individuals just starting their prep.",
    features: [
      "Access to 100+ basic problems",
      "Limited AI interview simulations (2/mo)",
      "Standard code editor features",
      "Community support",
      "Basic performance tracking",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Everything you need to land your dream job at a top tech company.",
    features: [
      "Access to all 1000+ premium problems",
      "Unlimited AI interview simulations",
      "Priority peer matching",
      "Advanced performance analytics",
      "Private workspace & custom notes",
      "Priority email support",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "Tailored solutions for coding bootcamps and universities.",
    features: [
      "Everything in Pro",
      "Custom problem sets & curriculum",
      "Batch student management",
      "Advanced admin dashboard",
      "API access for integrations",
      "Dedicated account manager",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

const faqs = [
  {
    question: "Can I cancel my subscription at any time?",
    answer: "Yes, you can cancel your subscription at any time from your account settings. You will continue to have access to your plan features until the end of your current billing period.",
  },
  {
    question: "Is there a student discount available?",
    answer: "We offer a 50% discount for students with a valid .edu email address. Please contact our support team to verify your student status.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards, PayPal, and Apple Pay. For enterprise customers, we also support bank transfers and invoicing.",
  },
  {
    question: "How does AI interview simulation work?",
    answer: "Our AI uses advanced natural language processing to conduct realistic technical and behavioral interviews. It adapts its questions based on your responses and provides detailed feedback on your performance.",
  },
];

const PricingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[30%] bg-highlight/10 blur-[100px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-primary font-bold tracking-wider uppercase text-sm mb-4">Pricing Plans</h2>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
                Invest in your <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-highlight">career growth</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Choose the plan that's right for you. Whether you're a student or a seasoned pro, we have a plan to help you excel.
              </p>
            </motion.div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={cn(
                  "relative flex flex-col p-8 rounded-3xl border border-border/50 bg-background/50 backdrop-blur-xl transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5",
                  plan.popular && "border-primary/50 ring-1 ring-primary/20 scale-105 md:scale-110 z-10 bg-linear-to-b from-primary/5 to-transparent"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest">
                    Most Popular
                  </div>
                )}

                <div className="mb-8">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {plan.description}
                  </p>
                </div>

                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                  {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
                </div>

                <Button 
                  variant={plan.popular ? "default" : "outline"} 
                  className={cn(
                    "w-full py-6 rounded-xl text-base font-bold mb-8 transition-all active:scale-95",
                    plan.popular && "shadow-lg shadow-primary/20"
                  )}
                >
                  {plan.cta}
                </Button>

                <div className="space-y-4 grow">
                  <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">What's included:</p>
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3">
                      <div className="mt-1 rounded-full bg-primary/10 p-0.5">
                        <Check className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto py-20 border-t border-border/40">
            <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4">
                    <HelpCircle className="w-3.5 h-3.5" />
                    FAQ
                </div>
                <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
                <p className="text-muted-foreground">Everything you need to know about our plans and features.</p>
            </div>
            
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="border-border/40">
                  <AccordionTrigger className="text-left text-lg font-medium hover:text-primary transition-colors">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* CTA Section */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-20 p-12 rounded-[2.5rem] bg-linear-to-br from-primary/10 via-highlight/5 to-transparent border border-primary/20 relative overflow-hidden text-center"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full -mr-20 -mt-20" />
            <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to ace your next interview?</h2>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                    Join over 50,000 developers who use MeetAI to sharpen their skills and land jobs at companies like Google, Meta, and Amazon.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="lg" className="px-10 py-7 rounded-2xl text-lg font-bold">
                        Get Started Now
                    </Button>
                    <Button size="lg" variant="outline" className="px-10 py-7 rounded-2xl text-lg font-bold">
                        Browse Problems
                    </Button>
                </div>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="py-12 border-t border-border/40 text-center text-muted-foreground text-sm">
        <p>&copy; 2026 MeetAI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default PricingPage;
