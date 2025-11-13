import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { Loader2,Plus } from "lucide-react";

interface CreateChallengeFormProps {
  onSuccess?: () => void;
}

const CreateChallengeForm = ({ onSuccess }: CreateChallengeFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    xp: "",
    difficulty: "Beginner",
    type: "Project",
    deadline: "",
    requirements: "",
    resources: "",
  });

  const createChallengeMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const resourcesArray = data.resources
        .split(",")
        .map((r) => r.trim())
        .filter((r) => r.length > 0);

      const response = await api.post("/admin/challenges", {
        ...data,
        xp: parseInt(data.xp),
        resources: resourcesArray,
      });
      return response.data;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Challenge created successfully!",
      });
      // Reset form
      setFormData({
        title: "",
        description: "",
        xp: "",
        difficulty: "Beginner",
        type: "Project",
        deadline: "",
        requirements: "",
        resources: "",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to create challenge",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.xp || !formData.deadline) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createChallengeMutation.mutate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Build a Todo App"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe the challenge..."
          rows={4}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="xp">XP Reward *</Label>
          <Input
            id="xp"
            type="number"
            min="1"
            value={formData.xp}
            onChange={(e) => setFormData({ ...formData, xp: e.target.value })}
            placeholder="e.g., 100"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty *</Label>
          <Select
            value={formData.difficulty}
            onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
              <SelectItem value="All Levels">All Levels</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type *</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData({ ...formData, type: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Project">Project</SelectItem>
              <SelectItem value="Coding">Coding</SelectItem>
              <SelectItem value="Quiz">Quiz</SelectItem>
              <SelectItem value="Design">Design</SelectItem>
              <SelectItem value="Backend">Backend</SelectItem>
              <SelectItem value="Frontend">Frontend</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="deadline">Deadline *</Label>
          <Input
            id="deadline"
            type="datetime-local"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirements">Requirements</Label>
        <Textarea
          id="requirements"
          value={formData.requirements}
          onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
          placeholder="List the requirements for this challenge..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="resources">Resources (comma-separated URLs)</Label>
        <Input
          id="resources"
          value={formData.resources}
          onChange={(e) => setFormData({ ...formData, resources: e.target.value })}
          placeholder="https://example.com/resource1, https://example.com/resource2"
        />
      </div>

      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => onSuccess?.()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 gradient-hero"
          disabled={createChallengeMutation.isPending}
        >
          {createChallengeMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              Create Challenge
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

export default CreateChallengeForm;

