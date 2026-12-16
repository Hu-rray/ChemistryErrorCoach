# Chemistry Error Coach

Practice introductory stoichiometry in your browser. Submit a photo of your handwritten work or type your solution. The coach asks you to explain a correct answer or helps you find and correct a mistake. You can then try a new problem on your own.

## Before you start

- **API access.** To submit your own work, read handwriting, or generate practice problems, you need a project API key and permission to use the configured AI service. Ask your project administrator for access and any required network or sign-in setup. The repository includes a template only.
- **Python.** Run `python --version` in PowerShell. The app has been tested with Python 3.11 and 3.14. If needed, install [Python for Windows](https://www.python.org/downloads/windows/) and open a new PowerShell window.
- **Internet access, a browser, and curl.** Run `curl.exe --version` in PowerShell to check that curl is available.

## Download and configure the app

1. On GitHub, select **Code → Download ZIP**. In File Explorer, right-click the ZIP file and select **Extract All**. Open the folder containing `server.py` and `Start-ChemistryCoach.cmd`.
2. Copy [`.env.example`](.env.example) in that folder and rename the copy to `.env`. If you already have a `.env` file, edit it instead. Enable **File name extensions** in File Explorer to make sure the file is named `.env`, not `.env.txt`.
3. Open `.env` in Notepad. Replace the placeholder with your authorized project key and save the file.

   ```dotenv
   API_KEY=your-project-api-key
   ```

**Keep your key private.** Git ignores `.env`. The template `.env.example` is shared through GitHub, so never put a real key in it. Existing installations can keep their current `.env` files.

## Start the app

1. Double-click **Start-ChemistryCoach.cmd** and keep the command window open. If your browser does not open automatically, visit [http://127.0.0.1:8017/](http://127.0.0.1:8017/) on the same computer.
2. Select **Start a new problem**. If prompted, select **Sign in**, complete the authorization in your browser, then return to the app and retry.
3. When you finish, double-click **Stop-ChemistryCoach.cmd**. Closing the browser tab leaves the server running.

The Windows launchers use Python 3.11 if installed in its default per-user location. Otherwise, they use the `python` command. The app uses the Python standard library. No additional Python packages or OCR software are required.

## Work through a problem

| Step | What to do |
| --- | --- |
| **Submit** | Choose **Start a new problem**. Use **Upload photos** or **Enter text**. A single photo can include both the question and your work. You can also upload separate photos. Cover names and student IDs first. |
| **Review** | Select **Review my work**. Check the equation, coefficients, units, molar masses, and calculation steps. Correct any uncertain text marked `[?]` before choosing **Confirm & analyze**. |
| **Learn** | Explain why your solution works if you answered correctly. Otherwise, answer the coach's question and revise your work. **Hint** and **Explain this step** are available when you need help. |
| **Practice** | Solve a new problem without hints. Type your reasoning or upload a photo. Enter the final number in the unit shown beside the field. |
| **Summary** | Compare your first answer, revision, and practice result. Select **Practice again** to try another problem of the same type. |

Going **Home** or refreshing the page clears work in progress.

### Get help explaining a correct answer

Select **Check my reasoning** after you explain your solution. If you are stuck, select **I’m not sure**. When the coach asks for another try, select **Hint 1 of 2** for a clue. Try again to unlock **Hint 2 of 2** if you need it. Only hints you open count.

After both hints, try once more or select **I’m still not sure**. If the reasoning still needs work, the coach shows an **Example explanation**. Read it and select **Practice on your own** to continue. The summary and learning history distinguish a guided review from a successful explanation. Independent practice still has no hints.

### Submit handwritten practice work

1. Under **Try it on your own**, choose **Upload handwritten work** and select one clear photo. You can enlarge, replace, or remove the preview.
2. Select **Read photo**. The coach transcribes the handwriting without grading it or offering hints.
3. If you already typed an answer, choose **Use transcription** to replace it or **Close** to keep it. Review **Show your reasoning** and **Final answer**. Correct any `[?]` marks and check that the number matches the displayed unit.
4. Select **Submit my work** to grade the contents of the fields. You can skip the photo and type directly into both fields.

### Review a practice solution

Each practice problem allows three graded attempts. A correct solution on any attempt takes you straight to **Summary**. After three unsuccessful attempts, the coach explains what went wrong and shows the calculations, units, and correct answer. Expand **Your last attempt** to compare your work. Select **Continue to Summary** when you are ready.

The summary and learning history mark this outcome as **Solution reviewed**. An incomplete form, photo transcription, or failed request does not count as an attempt. Returning to the same exercise keeps your attempt count. Each new exercise starts at attempt one.

### Choose another practice problem

The coach generates new problems from your work. It keeps the same type of unit conversion and avoids the original equation and the ten most recent equations. Use the reaction and rounded classroom molar masses displayed for each new problem.

Practice problems use whole numbers throughout. For example, in **2H₂ + O₂ → 2H₂O**, use 2 g/mol for H₂ and 18 g/mol for H₂O. Starting with 8 g of H₂ gives 4 mol of H₂, then 4 mol of H₂O and finally 72 g of water. Your original problem keeps its stated values and precision.

Select **Different problem** to request another exercise. The app asks before replacing work you entered. An incorrect attempt or a trip back to the previous step keeps the current exercise. If generation fails, your existing work stays in place so you can retry.

## What the coach can check

Use a balanced reaction with a known amount of one reactant and all other reactants in excess. Ask for the mass or number of moles of one product. Include any molar masses supplied with the problem. Limiting-reactant and percent-yield problems are outside the current scope.

For your own problem, Python calculates the answer using the values you confirm during review. For practice, the app requests two candidates and shows the first that passes checks for atom balance, coefficients, and units. It chooses a multiple of the reactant coefficient and calculates the starting amount using whole-number atomic masses. These checks cannot guarantee chemical feasibility or perfect wording. Practice answers must match the exact whole-number result in the displayed unit.

## Privacy and learning history

**What leaves your computer?** Selecting **Review my work** for photos or **Read photo** in practice sends images to the configured AI service. AI feedback and grading send the relevant problem and your work. Practice generation sends the problem text, solution, explanation, feedback, concept, and recent exercise details. It excludes the original photos. The app does not keep a photo archive. Check your project's data handling requirements before submitting student work.

**How do I clear my history?** Open **How it works → Learning history** and select **Clear history**. The browser stores up to 100 completed session summaries and displays the latest ten. Clearing history also removes up to 64 recent exercise identifiers used to avoid repeats.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The browser cannot open the app | Extract the ZIP first. Start the app and keep its command window open. Use the address shown there on the same computer. The local address will not connect a second device. |
| The launcher cannot find Python | Run `python --version` in a new PowerShell window. If the launcher still fails, open PowerShell in the extracted folder and run `python -B -X utf8 server.py` to see the error. |
| The app reports a missing API key | Check that your key is in `.env` beside `server.py`. Save the file and retry. |
| Sign-in or access fails | Check your network connection and sign in with an authorized account. Ask your project administrator to verify access if the issue persists. |
| Practice generation fails | Check your connection. If an exercise fails validation, retry to request a different reaction. |

## Run the local tests

From the extracted project folder, run the following command in PowerShell.

```powershell
python -B -m unittest discover
```
