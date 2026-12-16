# Chemistry Error Coach

Practice introductory stoichiometry in your browser. Submit a photo of your handwritten work or type your solution. The coach asks you to explain a correct answer or helps you find and correct a mistake. You can then try a new problem on your own.

The app runs on your own Windows computer. Each person can download a copy and run it independently.

| What you want to do | What you need |
| --- | --- |
| Try the built-in problem and check your correction | Python and a web browser |
| Submit your own problem, read handwriting, get AI feedback, or generate and grade practice problems | Internet access, `curl.exe`, and an authorized Texas A&M University (TAMU) API key with access to `gpt-6-astra` |

You can [try the example](#try-the-example-without-an-api-key) before setting up TAMU access. Downloading this repository does not give you an API key or a token budget.

## Download and start on Windows

1. On this GitHub page, select **Code → Download ZIP**. In File Explorer, right-click the ZIP file and select **Extract All**. Open the extracted folder that contains `server.py` and `Start-ChemistryCoach.cmd`.
2. Check that Python is installed. Open PowerShell and run `python --version`. If you need Python, download it from [Python for Windows](https://www.python.org/downloads/windows/) and make sure the `python` command works in a new PowerShell window. This app has been tested locally with Python 3.11 and 3.14.
3. Double-click **Start-ChemistryCoach.cmd**. Keep the command window open. If the browser does not open automatically, visit [http://127.0.0.1:8017/](http://127.0.0.1:8017/) on the same computer.
4. When you finish, double-click **Stop-ChemistryCoach.cmd**. Closing the browser tab leaves the server running.

You can use the ZIP without installing Git. The Windows launchers use Python 3.11 if installed in its default per-user location. Otherwise, they use the `python` command. The app uses the Python standard library. There are no Python packages to install and no separate OCR software to set up.

## Try the example without an API key

1. Select **Try an example** and then **Confirm & analyze**. Leave the sample answer of **72.0 g** in place so you can see how the coach handles a mistake.
2. Choose **Grams of hydrogen** and select **Check my reasoning**. The starting quantity is 4.00 g of H₂. The sample solution treated it as 4.00 mol.
3. Enter the corrected reasoning below, type `36.0` in the answer field, and select **Check my revision**.

> I divide 4.00 g by 2.00 g/mol to get 2.00 mol H₂. The 2:2 mole ratio gives 2.00 mol H₂O. Multiplying by 18.0 g/mol gives 36.0 g H₂O.

The coach should confirm the revision. You can stop here without a key. To see the correct-answer path, start the example again and correct the solution in **Review** before you select **Confirm & analyze**.

The example checks your explanation locally using keywords. **Analyze with TAMU** and **Practice on your own** use TAMU even when you start from the example.

## Set up TAMU access

If you do not have a key, ask your instructor or TAMU project administrator whether you have access to the TAMU gateway and the required model. A personal OpenAI API key will not work with this app.

1. In PowerShell, run `curl.exe --version` to check that Windows can find curl.
2. In the folder containing `server.py`, make a copy of [env.example](env.example). Rename **the copy** to `.env`. Keep the original template unchanged. If you already have a `.env` file here, edit it instead of replacing it.
3. Open `.env` in a text editor such as Notepad. Replace only `your-tamu-billing-key` with the key authorized for your project. Keep the gateway and model as shown below. Save the file as plain text.

   ```dotenv
   TAMU_OPENAI_API_KEY=your-tamu-billing-key
   TAMU_OPENAI_BASE_URL=https://gateway.api.tamu.ai/v1
   TAMU_MODEL=gpt-6-astra
   ```

4. Check that the filename is exactly `.env`. In File Explorer, enable **File name extensions** to check for an extra `.txt` or `.example` extension.
5. In the app, select **TAMU access** at the bottom of the page. Look for **TAMU is connected** before submitting your own work.

**Keep your key private.** Git ignores `.env`. Never put your key in `env.example`, a screenshot, or a GitHub issue. If you share the app with someone else, send them the repository link so they can configure their own copy.

## Work through a problem

| Step | What to do |
| --- | --- |
| **Submit** | Choose **Start a new problem**. Use **Upload photos** or **Enter text**. A single photo can include both the question and your work. You can also upload separate photos. Cover names and student IDs first. |
| **Review** | Select **Review my work**. Check the equation, coefficients, units, molar masses, and calculation steps. Correct any uncertain text marked `[?]` before choosing **Confirm & analyze**. |
| **Learn** | Explain why your solution works if you answered correctly. Otherwise, answer the coach's question and revise your work. **Hint** and **Explain this step** are available when you need help. |
| **Practice** | Solve a new problem without hints. Type your reasoning or upload a photo. Enter the final number in the unit shown beside the field. |
| **Summary** | Compare your first answer, revision, and practice result. Select **Practice again** to try another problem of the same type. |

Going **Home** or refreshing the page clears work in progress.

### Submit handwritten practice work

1. Under **Try it on your own**, choose **Upload handwritten work** and select one clear photo. You can enlarge, replace, or remove the preview.
2. Select **Read photo**. TAMU transcribes the handwriting without grading it or offering hints.
3. If you already typed an answer, choose **Use transcription** to replace it or **Close** to keep it. Review **Show your reasoning** and **Final answer**. Correct any `[?]` marks and check that the number matches the displayed unit.
4. Select **Submit my work** to grade the contents of the fields. You can skip the photo and type directly into both fields.

### Choose another practice problem

The coach generates new problems with TAMU. It keeps the same type of unit conversion and avoids the original equation and the ten most recent equations. Use the reaction and molar masses displayed for each new problem.

Select **Different problem** to request another exercise. The app asks before replacing work you entered. An incorrect attempt or a trip back to the previous step keeps the current exercise. If generation fails, your existing work stays in place so you can retry.

## What the coach can check

Use a balanced reaction with a known amount of one reactant and all other reactants in excess. Ask for the mass or number of moles of one product. Include any molar masses supplied with the problem. Limiting-reactant and percent-yield problems are outside the current scope.

For your own problem, Python calculates the answer using the values extracted by TAMU. For practice, the app requests two candidates and shows the first that passes checks for atom balance, coefficients, and units. It uses a built-in table of atomic weights. These checks cannot guarantee chemical feasibility or perfect wording. Significant-figure formatting alone does not count as an error.

## Privacy, usage, and history

**What leaves your computer?** Selecting **Review my work** for photos or **Read photo** in practice sends images to TAMU. AI feedback and grading send the relevant problem and your work. Practice generation sends the problem text, solution, explanation, feedback, concept, and recent exercise details. It excludes the original photos. The app does not keep a photo archive. TAMU's data handling policies apply to submitted content.

**Where can I see token usage?** Select **TAMU** in the header. Reading handwriting, analyzing work, checking explanations, generating exercises, grading, and retries can consume tokens.

| View | What it shows |
| --- | --- |
| **This problem** | Tokens for the current problem. Starting another problem, going home, or refreshing resets this counter. |
| **This app** | Aggregate usage recorded by this installation in `coach-usage.sqlite3`. A `+` indicates missing usage data. Calls that receive no response may be absent. |
| **Shared TAMU project** | Monthly and project totals reported by TAMU, which can include other users and apps. Budget figures use TAMU's budget units. They do not indicate how many tokens remain. |

**How do I clear my history?** Open **How it works → Learning history** and select **Clear history**. The browser stores up to 100 completed session summaries and displays the latest ten. Clearing history also removes up to 64 recent exercise identifiers used to avoid repeats. It leaves app-wide token totals intact.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The browser cannot open the app | Extract the ZIP first. Start the app and keep its command window open. Use the address shown there on the same computer. The local address will not connect a second device. |
| The launcher cannot find Python | Run `python --version` in a new PowerShell window. If the launcher still fails, open PowerShell in the extracted folder and run `python -B -X utf8 server.py` to see the error. |
| The app reports a missing TAMU key | Check that `.env` is beside `server.py` and that you replaced the placeholder in that file. Save it and select **TAMU access** again. |
| TAMU requests sign-in or denies access | Check your Cloudflare WARP connection and use **Sign in to TAMU** when prompted. If access still fails, ask your project administrator to verify gateway and model access. |
| The example works but practice fails | Practice requires TAMU access. Check the connection first. If the generated problem fails validation, retry to request a new one. |

## Run the local tests

From the extracted project folder, run the following command in PowerShell. The tests do not require a live TAMU key.

```powershell
python -B -m unittest test_coach test_practice test_usage
```
