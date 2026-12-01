# Plan and build modes

Plan mode asks the agent for a plan before it changes anything. Build mode, the default, lets it
work straight away.

## Switch modes

- Click **Build** or **Plan** in the composer's control row.
- Press **Shift+Tab** in the composer.
- Send `/plan` or `/default` on its own.

The mode belongs to the thread, so each thread keeps its own. To open every new chat in plan
mode, turn on **Start new chats in plan mode** in **Settings > Avi Code**.

Codex and Claude support plan mode. Providers without it hide the toggle and run in build mode.

In plan mode Claude cannot edit files. It can still run commands to investigate, and asks you
first for any command that might change something. It also asks before each call to a connected
tool, such as a database query. Pick **Always allow this session** to stop being asked about that
tool for the rest of the thread.

## Act on a plan

When the agent finishes a plan, the composer shows **Plan ready**:

- Leave the composer empty and press **Implement** to switch to build mode and carry out the plan.
- Type feedback and press **Refine** to get a revised plan.
- Open the arrow next to **Implement** and pick **Implement in a new thread** to build it in a
  fresh thread, leaving the plan thread as it is.

Attaching files sends your message as feedback on the plan, not as an implementation.
