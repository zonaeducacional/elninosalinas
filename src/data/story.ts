export interface Scene {
  id: string;
  videoSrc: string;
  imageSrc: string;
  text: string;
  question: string;
  keywords: string[];
  hint: string;
}

export const storyScenes: Record<string, Scene> = {
  "cena-1": {
    id: "cena-1",
    videoSrc: "/videos/cena1.mp4",
    imageSrc: "/images/cena1.jpg",
    text: "Você acorda na biblioteca da escola. O silêncio é absoluto. Um bilhete na mesa diz: 'O guardião do conhecimento que nunca dorme, que tem folhas mas não é árvore, esconde a próxima pista.'",
    question: "Onde você vai procurar?",
    keywords: ["livro", "livros", "estante", "enciclopédia", "enciclopedia"],
    hint: "Pense em algo que você encontra em bibliotecas e que possui 'folhas' de papel."
  },
  "cena-2": {
    id: "cena-2",
    videoSrc: "/videos/cena2.mp4",
    imageSrc: "/images/cena2.jpg",
    text: "Você encontra uma chave dentro do livro! Nela há uma etiqueta: 'Vá para o lugar onde a vida microscópica ferve e os elementos reagem.' Com a chave em mãos, você caminha pelo corredor escuro...",
    question: "Qual sala você está procurando no fim do corredor?",
    keywords: ["ciência", "ciencias", "laboratório", "laboratorio", "química", "quimica", "biologia"],
    hint: "Qual matéria escolar estuda os elementos, reações e a vida microscópica?"
  },
  "cena-3": {
    id: "cena-3",
    videoSrc: "/videos/cena3.mp4",
    imageSrc: "/images/cena3.jpg",
    text: "A chave abriu a porta! No laboratório, um frasco brilha com uma luz verde. Na lousa há uma anotação manchada: 'A saída secreta está no reflexo daquele que te observa todos os dias, mas não fala.'",
    question: "Para qual objeto da sala você deve olhar agora?",
    keywords: ["espelho", "vidro", "reflexo"],
    hint: "Onde você consegue ver o seu próprio rosto refletido?"
  },
  "cena-4": {
    id: "cena-4",
    videoSrc: "/videos/cena4.mp4",
    imageSrc: "/images/cena4.jpg",
    text: "Você se aproxima e o espelho se move magicamente como uma porta secreta, revelando a luz da lua! Você escapou. 'O verdadeiro cativeiro não tem paredes, é a mente que se recusa a pensar.'",
    question: "",
    keywords: [],
    hint: ""
  }
};

export const firstSceneId = "cena-1";

// Simple validation logic
export const checkAnswer = (input: string, keywords: string[]): boolean => {
  const normalizedInput = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // remove accents
    
  return keywords.some(keyword => {
    const normalizedKeyword = keyword
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return normalizedInput.includes(normalizedKeyword);
  });
};
