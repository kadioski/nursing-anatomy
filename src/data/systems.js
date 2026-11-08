export const systems = [
  {
    id: 'skeletal', name: 'Skeletal system', color: 'lavender', tagline: 'The framework that supports it all.',
    description: 'Discover the bones that support, protect, and move us.',
    overview: 'The adult skeleton usually contains 206 bones. Together with cartilage, ligaments, and joints, it supports the body, protects organs, stores minerals, and houses blood-forming marrow.',
    nursing: 'Assess pain, alignment, circulation, sensation, and movement when caring for a patient with a musculoskeletal injury. Compare affected and unaffected limbs and report changes promptly.',
    structures: [
      { name: 'Axial skeleton', location: 'Central axis of the body', function: 'The skull, vertebral column, and thoracic cage protect the brain, spinal cord, heart, and lungs.' },
      { name: 'Appendicular skeleton', location: 'Limbs and their attachment girdles', function: 'The upper and lower limbs, shoulder girdles, and pelvic girdle enable movement and interaction with the environment.' },
      { name: 'Bone marrow', location: 'Within certain bones', function: 'Red marrow produces blood cells; yellow marrow is predominantly a fat store.' },
    ],
  },
  {
    id: 'muscular', name: 'Muscular system', color: 'peach', tagline: 'Every movement starts here.',
    description: 'Understand how muscles turn intention into movement.',
    overview: 'Skeletal, cardiac, and smooth muscle create movement, maintain posture, generate heat, and move substances through the body. Skeletal muscle is generally voluntary; cardiac and smooth muscle are involuntary.',
    nursing: 'Observe mobility, muscle strength, and activity tolerance. Support safe transfers, encourage prescribed range-of-motion exercises, and watch for deconditioning during prolonged bed rest.',
    structures: [
      { name: 'Diaphragm', location: 'Between the thoracic and abdominal cavities', function: 'Contracts and flattens during inspiration, increasing thoracic volume and drawing air into the lungs.' },
      { name: 'Biceps brachii', location: 'Anterior upper arm', function: 'Flexes the elbow and helps supinate the forearm (turn the palm upward).' },
      { name: 'Quadriceps femoris', location: 'Anterior thigh', function: 'A group of four muscles that extends the knee and supports standing and walking.' },
      { name: 'Gastrocnemius', location: 'Superficial posterior lower leg', function: 'Plantarflexes the ankle and assists knee flexion; important for pushing off during walking.' },
    ],
  },
  {
    id: 'cardiovascular', name: 'Cardiovascular system', color: 'rose', tagline: 'A remarkable rhythm. A vital connection.',
    description: 'Follow the heart and the pathways that keep us going.',
    overview: 'The heart and blood vessels circulate blood to deliver oxygen and nutrients, remove waste, distribute hormones, and support temperature regulation. The right heart pumps to the lungs; the left heart pumps to the body.',
    nursing: 'Connect pulse, blood pressure, skin colour, temperature, capillary refill, and symptoms to perfusion. New chest pain, shortness of breath, or signs of poor perfusion require prompt assessment and escalation.',
    structures: [
      { name: 'Right ventricle', location: 'Anterior portion of the heart', function: 'Pumps deoxygenated blood through the pulmonary artery to the lungs.' },
      { name: 'Left ventricle', location: 'Left inferior portion of the heart', function: 'Its thick muscular wall generates pressure to pump oxygenated blood into the aorta and systemic circulation.' },
      { name: 'Arteries and veins', location: 'Throughout the body', function: 'Arteries carry blood away from the heart; veins return blood to the heart. Oxygen content depends on the circuit.' },
      { name: 'Capillaries', location: 'Microscopic networks within tissues', function: 'Thin walls allow exchange of gases, nutrients, fluid, and waste between blood and tissues.' },
    ],
  },
  {
    id: 'respiratory', name: 'Respiratory system', color: 'mint', tagline: 'Make every breath a connection.',
    description: 'Explore the airways and the science of every breath.',
    overview: 'The respiratory system conducts air to the lungs and exchanges oxygen and carbon dioxide. Ventilation moves air; gas exchange occurs across the alveolar-capillary membrane.',
    nursing: 'Assess respiratory rate, rhythm, depth, effort, breath sounds, and oxygen saturation alongside the patient’s overall condition. A saturation reading does not replace assessment of breathing or ventilation.',
    structures: [
      { name: 'Trachea', location: 'From the larynx into the upper chest', function: 'Conducts air toward the bronchi. Cartilage helps maintain an open airway.' },
      { name: 'Bronchi', location: 'Branches entering the right and left lungs', function: 'Conduct air and divide into progressively smaller airways called bronchioles.' },
      { name: 'Alveoli', location: 'Microscopic air sacs within the lungs', function: 'Provide a large, thin surface for oxygen and carbon dioxide diffusion between air and blood.' },
      { name: 'Pleura', location: 'Around the lungs and inside the chest wall', function: 'A double-layered serous membrane with a small amount of fluid that reduces friction during breathing.' },
    ],
  },
  {
    id: 'nervous', name: 'Nervous system', color: 'blue', tagline: 'The body’s incredible communication network.',
    description: 'Connect the brain, spinal cord, and nerves.',
    overview: 'The nervous system senses changes, processes information, and coordinates responses. The central nervous system contains the brain and spinal cord; peripheral nerves connect them to the rest of the body.',
    nursing: 'Notice changes in level of consciousness, orientation, speech, pupil response, sensation, and movement. Sudden focal weakness or speech changes can signal stroke and need emergency escalation.',
    structures: [
      { name: 'Cerebrum', location: 'Largest, upper portion of the brain', function: 'Supports conscious thought, memory, sensory interpretation, and voluntary movement.' },
      { name: 'Cerebellum', location: 'Posterior brain, beneath the cerebrum', function: 'Coordinates balance, posture, and smooth, precise movement.' },
      { name: 'Brainstem', location: 'Between the brain and spinal cord', function: 'Contains centres important for breathing, heart rate, and other essential functions.' },
      { name: 'Spinal cord', location: 'Within the vertebral canal', function: 'Carries signals between brain and body and coordinates many reflexes.' },
    ],
  },
  {
    id: 'digestive', name: 'Digestive system', color: 'sand', tagline: 'From nourishment to energy.',
    description: 'Trace how the body breaks down and absorbs nutrients.',
    overview: 'The digestive tract breaks food into absorbable molecules, absorbs nutrients and water, and eliminates solid waste. Accessory organs, including the liver and pancreas, support digestion.',
    nursing: 'Assess intake, swallowing, abdominal symptoms, hydration, and bowel patterns. Report new severe abdominal pain, gastrointestinal bleeding, or significant changes according to local protocols.',
    structures: [
      { name: 'Stomach', location: 'Upper left abdomen', function: 'Mixes food with acid and enzymes and begins substantial protein digestion.' },
      { name: 'Small intestine', location: 'Between the stomach and large intestine', function: 'The duodenum, jejunum, and ileum complete most digestion and absorb most nutrients.' },
      { name: 'Large intestine', location: 'Frames the small intestine in the abdomen', function: 'Absorbs water and electrolytes and forms and transports faeces.' },
      { name: 'Liver and gallbladder', location: 'Right upper abdomen', function: 'The liver produces bile; the gallbladder stores and concentrates it. Bile helps emulsify fats.' },
    ],
  },
];
