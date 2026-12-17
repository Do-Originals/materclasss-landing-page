"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { RegistrationModal } from "./RegistrationModal";
import { trackMetaEvent } from "@/lib/metaPixel";

interface CheckoutButtonProps {
  className?: string;
  text?: string;
  course?: { name: string, price: number };
}

export function CheckoutButton({ 
  className = "", 
  text = "Register Now",
  course = { name: "Digital Marketing Master Class", price: 99 }
}: CheckoutButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <Button
        onClick={() => {
          trackMetaEvent("InitiateCheckout", {
            content_name: course.name,
            content_type: "product",
            num_items: 1,
            value: course.price,
            currency: "INR",
          });
          setIsModalOpen(true);
        }}
        className={`flex items-center justify-center gap-2 ${className}`}
      >
        <span>{text}</span>
      </Button>
      <RegistrationModal 
        course={isModalOpen ? course : null} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
