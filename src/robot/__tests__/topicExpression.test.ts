import { describe, expect, it } from "vitest";
import { extractFaceTag, pickTopicExpression, resolveChatExpression } from "../topicExpression.ts";

describe("Bilingual topic-to-expression matcher", () => {
  it("picks ocean, Egyptian (pharaoh/mummy), shark, dino, space, and food faces in EN & PT-BR", () => {
    expect(pickTopicExpression("tell me about the ocean")).toBe("mermaid");
    expect(pickTopicExpression("me fala sobre o oceano")).toBe("mermaid");
    expect(pickTopicExpression("sharks in the ocean")).toBe("shark");
    expect(pickTopicExpression("tell me about mummies")).toBe("mummy");
    expect(pickTopicExpression("who was the greatest pharaoh?")).toBe("pharaoh");
    expect(["pharaoh", "mummy"]).toContain(pickTopicExpression("tell me about the egyptians"));
    expect(["pharaoh", "mummy"]).toContain(pickTopicExpression("me conta sobre os egípcios"));
    expect(pickTopicExpression("why did dinosaurs go extinct?")).toBe("dino");
    expect(pickTopicExpression("what are black holes?")).toBe("black_hole");
    expect(pickTopicExpression("o que são buracos negros?")).toBe("black_hole");
    expect(pickTopicExpression("let's play minecraft")).toBe("gamer");
    expect(pickTopicExpression("I love pizza so much")).toBe("pizza");
    expect(pickTopicExpression("how are you doing today?")).toBeNull();
  });

  it("falls back to reply text when user message has no specific topic, and happy otherwise", () => {
    expect(resolveChatExpression("tell me a cool fact!", "Octopuses have three hearts!")).toBe(
      "octopus"
    );
    expect(resolveChatExpression("how are you?", "I am doing great today!")).toBe("happy");
    expect(pickTopicExpression("tell me about the ochen")).toBe("mermaid");
    expect(["pharaoh", "mummy"]).toContain(pickTopicExpression("tell me about the egiptians"));
  });

  it("parses and strips leading Gemini [face:NAME] tags cleanly", () => {
    expect(extractFaceTag("[face:ph")).toEqual({ expression: null, text: "", pendingTag: true });
    expect(extractFaceTag("[face:pharaoh] The ancient Egyptians built huge pyramids!")).toEqual({
      expression: "pharaoh",
      text: "The ancient Egyptians built huge pyramids!",
      pendingTag: false,
    });
    expect(extractFaceTag("[face:mermaid] The ocean is super deep!")).toEqual({
      expression: "mermaid",
      text: "The ocean is super deep!",
      pendingTag: false,
    });
    expect(extractFaceTag("Hello Buddy!")).toEqual({
      expression: null,
      text: "Hello Buddy!",
      pendingTag: false,
    });
  });
});
